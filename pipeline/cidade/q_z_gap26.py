from rural import *
S = Farm(__name__, [[-123.1, 1330.0], [-74.5, 1394.0], [13.4, 1436.7]], seed=1026, squeeze=True, yards=False, town=True)
REMOVED, WORKS = S.build()
