"""Convert the Apache-2.0 Achim Rabus Russian HTR weights to a batch-one ONNX graph.

No PyTorch, pickle deserialization or execution of publisher code. Reads only the
tensor metadata from the SHA-pinned release and the little-endian storage arrays.
Inputs from https://huggingface.co/achimrabus/crnn-ctc-russian/tree/ebb5fc91eb44f40f049bafd74bc95f7c0e2b1ee8
"""
import hashlib
import json
from pathlib import Path
import pickletools
import struct
import sys
import zipfile

import numpy as np

SHA = '74482bd0eb8e33b25a197d0452559b888809dd0ae4e014274301a513f553dd32'


def arrays(path):
    if hashlib.sha256(path.read_bytes()).hexdigest() != SHA:
        raise ValueError('Expected crnn-ctc-russian best_model.pt at the documented revision')
    with zipfile.ZipFile(path) as archive:
        ops = list(pickletools.genops(archive.read('best_model/data.pkl')))
        # Inspect tensor descriptors with a data-only stack. Calls and imports are never run.
        stack, marks, memo = [], [], {}
        for command, arg, _ in ops:
            op = command.name
            if op == 'PROTO':
                continue
            if op in ('BINPUT', 'LONG_BINPUT'):
                memo[arg] = stack[-1]
            elif op in ('BINGET','LONG_BINGET'):
                stack.append(memo[arg])
            elif op in ('GLOBAL', 'BINUNICODE', 'BININT', 'BININT1', 'BININT2', 'BINFLOAT'):
                stack.append(arg)
            elif op in ('EMPTY_DICT', 'EMPTY_LIST', 'EMPTY_TUPLE', 'NONE', 'NEWFALSE'):
                stack.append({'EMPTY_DICT': {}, 'EMPTY_LIST': [], 'EMPTY_TUPLE': ()}.get(op))
            elif op == 'MARK':
                marks.append(len(stack))
            elif op in ('TUPLE', 'TUPLE1', 'TUPLE2'):
                i = marks.pop() if op == 'TUPLE' else len(stack)-int(op[-1])
                seq = tuple(stack[i:])
                stack[i:] = [seq]
            elif op == 'BINPERSID':
                assert stack[-1][0] == 'storage'
            elif op == 'REDUCE':
                args, name = stack.pop(), stack.pop()
                if name == 'collections OrderedDict':
                    stack.append({})
                elif name == 'torch._utils _rebuild_tensor_v2':
                    stack.append(args[:4])
                else:
                    raise ValueError('Unexpected tensor metadata')
            elif op == 'SETITEM':
                val, key = stack.pop(), stack.pop()
                stack[-1][key] = val
            elif op in ('SETITEMS','APPENDS'):
                i = marks.pop()
                if op == 'SETITEMS':
                    stack[i-1].update(zip(stack[i::2], stack[i+1::2]))
                else:
                    stack[i-1].extend(stack[i:])
                del stack[i:]
            elif op == 'BUILD':
                stack.pop()
            elif op == 'APPEND':
                item = stack.pop()
                stack[-1].append(item)
            elif op == 'STOP':
                break
            else:
                raise ValueError(op)
        tensors = {}
        for key,(store,offset,shape,strides) in stack[0]['model_state_dict'].items():
            if not key.endswith('num_batches_tracked'):
                assert store[1]=='torch FloatStorage'
                data = np.frombuffer(archive.read('best_model/data/'+store[2]),dtype='<f4', count=int(np.prod(shape)), offset=4*offset).reshape(shape)
                assert tuple(v//4 for v in data.strides)==strides
                tensors[key]=data
        return tensors


# The subset of ONNX Protobuf used here is small: bytes, unsigned integers and floats.
def varint(x):
    x = int(x)
    assert x >= 0
    out = bytearray()
    while x > 127:
        out.append(128 | (x & 127))
        x >>= 7
    return bytes(out) + bytes([x])


def field(n, v):
    if isinstance(v, int):
        return varint(n*8) + varint(v)
    if isinstance(v, float):
        return varint(n*8+5) + struct.pack('<f', v)
    if isinstance(v, str):
        v=v.encode('utf-8')
    return varint(n*8+2) + varint(len(v)) + v


def tensor_type(name, shape):
    dimensions = b''.join(field(1, field(1 if isinstance(v,int) else 2,v)) for v in shape)
    return field(1,name) + field(2,field(1,field(1,1)+field(2,dimensions)))


def graph(data):
    constants = []
    nodes = []

    def constant(name, val):
        a = np.ascontiguousarray(val)
        assert a.dtype in (np.float32,np.int64)
        desc = b''.join(field(1,d) for d in a.shape) + field(2,1 if a.dtype==np.float32 else 7)
        constants.append(field(5,desc+field(8,name)+field(9,a.tobytes())))
        return name

    def layer(op, *inputs, **attrs):
        name = op+'_'+str(len(nodes))
        raw = b''.join(field(1,x) for x in inputs) + field(2,name) + field(4,op)
        for key,val in attrs.items():
            kind, tag = {int:(2,3), list:(7,8), float:(1,2), str:(3,4)}[type(val)]
            vals = val if isinstance(val,list) else [val]
            attr = field(1,key) + field(20,kind) + b''.join(field(tag,x) for x in vals)
            raw += field(5,attr)
        nodes.append(field(1,raw))
        return name

    x = 'line'
    for j in (0,4,8,11):
        conv, norm = 'cnn.'+str(j)+'.', 'cnn.'+str(j+1)+'.'
        # Fold the trained running mean and variance into the preceding convolution.
        scale = data[norm+'weight'] / np.sqrt(data[norm+'running_var']+1e-5)
        weight = constant(conv+'weight',data[conv+'weight']*scale[:,None,None,None])
        bias = constant(conv+'bias',(data[conv+'bias']-data[norm+'running_mean'])*scale+data[norm+'bias'])
        x = layer('Conv',x,weight,bias,pads=[1,1,1,1])
        x = layer('LeakyRelu',x,alpha=0.2)
        if j!=8:
            x = layer('MaxPool',x,kernel_shape=[2,2],strides=[2,2])
    x = layer('Transpose',x,perm=[3,0,1,2])
    x = layer('Reshape',x,constant('input_size',np.array([-1,1,768],dtype='<i8')))
    shape = constant('step_size',np.array([-1,1,512],dtype='<i8'))
    for j in range(3):
        def gates(key):
            # Reorder the PyTorch input/forget/cell/output gates for ONNX (IOFC).
            rows = []
            for direction in ('','_reverse'):
                v=data['rnn.'+key+'_l'+str(j)+direction]
                rows.append(np.concatenate([np.split(v,4)[i] for i in (0,3,1,2)]))
            return np.stack(rows)
        w=constant('W'+str(j),gates('weight_ih'))
        r=constant('R'+str(j),gates('weight_hh'))
        b=constant('B'+str(j),np.concatenate((gates('bias_ih'),gates('bias_hh')),axis=1))
        x=layer('LSTM',x,w,r,b,direction='bidirectional',hidden_size=256)
        x=layer('Reshape',x,shape)
    x=layer('MatMul',x,constant('fc_weight',data['fc.weight'].T))
    x=layer('Add',x,constant('fc_bias',data['fc.bias']))
    x=layer('Softmax',x,axis=2)
    x=layer('Transpose',x,perm=[1,0,2])
    body=b''.join(nodes)+field(2,'Russian_HTR')+b''.join(constants)
    body+=field(11,tensor_type('line',[1,1,128,'width']))
    body+=field(12,tensor_type(x,[1,'length',247]))
    return field(1,8)+field(2,'FOUNDER')+field(7,body)+field(8,field(2,17))


if __name__=='__main__':
    weights, symbols, dest = map(Path, sys.argv[1:4])
    if hashlib.sha256(symbols.read_bytes()).hexdigest() != '2d205bc2214670245eb624112022a153a34fc1c851c0ef45d9c82c7191046716':
        raise ValueError('Expected symbols.txt from the same revision')
    dest.mkdir(exist_ok=True, parents=True)
    letters = [''] + symbols.read_text(encoding='utf8').splitlines()
    assert len(letters)==247 and letters[1]==' '
    (dest/'hand.onnx').write_bytes(graph(arrays(weights)))
    (dest/'hand.json').write_text(json.dumps(letters,ensure_ascii=False),encoding='utf8')
