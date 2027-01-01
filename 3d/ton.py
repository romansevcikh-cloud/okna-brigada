import numpy as np
from PIL import Image

# sluneční tón a víc světla, ať je omítka bílá a ne šedá
def tep(im): a=np.asarray(im).astype(np.float32)/255; a=a*np.array([1.065,1.05,1.02]); return Image.fromarray((np.clip(np.where(a>.9,.9+(a-.9)*.7,a),0,1)*255).astype('uint8'))
