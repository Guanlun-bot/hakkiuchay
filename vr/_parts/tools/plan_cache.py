"""plan.py 算一次約一分鐘；程式和推定圖都沒改時直接用上次的結果（/tmp/douan-plan.pkl）"""
import os, pickle, sys
H = os.path.dirname(os.path.abspath(__file__)); F = '/tmp/douan-plan.pkl'; SRC = [os.path.join(H, 'plan.py'), os.path.join(H, 'planlib.py'), os.path.join(H, '../../douan/data.json')]
KEYS = ('L', 'houses', 'n0', 'nplain', 'FACES', 'LOT', 'water', 'WATB', 'RAIL', 'rails', 'LUG', 'D', 'CANALS', 'CANSRC', 'Z', 'big_w')
if os.path.exists(F) and os.path.getmtime(F) > max(map(os.path.getmtime, SRC)): globals().update(pickle.load(open(F, 'rb')))
else:
    import plan; globals().update({k: getattr(plan, k) for k in KEYS}); pickle.dump({k: getattr(plan, k) for k in KEYS}, open(F, 'wb'))
