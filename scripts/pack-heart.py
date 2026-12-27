"""Pack selected BodyParts3D 4.3 OBJ meshes (named <FJ number>.obj).
See NOTICE for atlas credits. Little endian records: FJ id, vertex count,
triangle count (uint32), XYZ (int16 at .01 mm) and uint16 triangle indices.
"""
import struct
import sys
from pathlib import Path

root = Path(sys.argv[1])
ids = [*range(2417,2424),*range(2426,2440),*range(2631,2642),2649,2655,
       2657,2667,2671,2692,2723,2737,2924,2925,2944,2966,3019,3020,3040,
       3411,3413,3427,3441,3645]
data = bytearray()
for n in ids:
    points, triangles = [], []
    for row in (root/f'{n}.obj').read_text().splitlines():
        if row.startswith('v '):
            x,y,z = map(float,row.split()[1:])
            points.append((x-20,z-1240,-y-118))
        elif row.startswith('f '):
            face = [int(i.split('/')[0])-1 for i in row.split()[1:]]
            assert len(face)==3 and min(face)>=0 and max(face)<len(points)
            # Clip the distal aorta and IVC exactly at one transverse plane.
            polygon = []
            for a,b in zip(face,face[1:]+face[:1]):
                pa,pb = points[a],points[b]
                if pa[1] >= -78:
                    polygon.append(a)
                if (pa[1] >= -78) != (pb[1] >= -78):
                    t = (-78-pa[1])/(pb[1]-pa[1])
                    polygon.append(len(points))
                    points.append(tuple(x+t*(y-x) for x,y in zip(pa,pb)))
            for j in range(1,len(polygon)-1):
                triangles.append([polygon[0],polygon[j],polygon[j+1]])
    used = sorted({i for face in triangles for i in face})
    lookup = {idx:new for new,idx in enumerate(used)}
    data.extend(struct.pack('<III',n,len(used),len(triangles)))
    for i in used:
        data.extend(struct.pack('<hhh',*(round(c*100) for c in points[i])))
    for face in triangles:
        data.extend(struct.pack('<HHH',*(lookup[i] for i in face)))
    if len(data)%4: data.extend(b'\0\0')
Path('preview/heart.bin').write_bytes(data)
