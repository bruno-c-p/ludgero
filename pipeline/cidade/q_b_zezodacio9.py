from district import *
from highlight8_pieces import *
B = District(__name__, ficha='zezo_dacio', limits=(925, 1063.1), seed=109, specials={'d31': refrigerates8}, skip_list=['fundos d322'])
REMOVED, WORKS = B.build()
