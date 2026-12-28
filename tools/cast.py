# who there is: read by people.py
def dyed(c):
    # a plain cloth in one colour, with the weave and the folds left in
    def f(im):
        a = np.asarray(im, 'f4').copy(); a[..., :3] *= np.array([int(c[i:i + 2], 16) for i in (1, 3, 5)], 'f4') / 255 * 1.12
        return Image.fromarray(np.uint8(np.clip(a, 0, 255)))
    return f


def both(**k): return [(f'{g}/{s}-{n.replace("_", "-")}', v) for g, d in k.items() for n, v in d.items() for s in 'lr']  # the same on the left and the right
def one(**k): return [(f'{g}/{g}-{n.replace("_", "-")}', v) for g, d in k.items() for n, v in d.items()]
def mood(race, **k): return [(f'expression/units/{race}/' + n.replace('_', '-'), v) for n, v in k.items()]


make('rider', 'male', 'male_casualsuit04', 'shoes05', skin='young_african_male', size=(1024, 1024), levels=(dict(skin=4600, cloth=1712, shoes=1500, eyes=160, face=2200, scalp=1300, cap=99),), folds=0.8, normal=True, build=dict(race='african', muscle=1, weight=0.2, broad=1, face=[(f'armslegs/{s}-{m}-muscle-incr', k) for s in 'lr' for m, k in (('upperarm', 0.8), ('upperarm-shoulder', 0.7), ('lowerarm', 0.7))] + [(f'torso/torso-{m}-incr', k) for m, k in (('vshape', 0.8), ('muscle-dorsi', 0.7), ('muscle-pectoral', 0.5))] + one(head=dict(square=0.35), chin=dict(width_incr=0.4, jaw_drop_incr=0.2)) + both(cheek=dict(cheek_bones_incr=0.4))), stature=1.8, beard=0.45, dress=Vest)
save('rider')
near = dict(skin=420, cloth=1500, shoes=400, hair=1300, eyes=120, face=1500, scalp=420, cap=99)
middle = dict(skin=150, cloth=620, shoes=160, hair=600, eyes=40, face=460, scalp=200, cap=40)
far = dict(skin=70, cloth=280, shoes=60, hair=160, head=170, eyes=12, cap=8)
# the afro is many small pieces that fall apart when there are fewer triangles
curly = tuple(dict(l, hair=n) for l, n in ((near, 2300), (middle, 1100), (far, 420)))
P = dict(levels=(near, middle, far), rough=0.22)
make('tee', 'male', 'male_casualsuit04', 'shoes05', 'short02', 'young_caucasian_male', beard=0.35, eyes='lightblue', build=dict(muscle=0.1, face=one(chin=dict(width_incr=0.4), nose=dict(scale_vert_incr=0.3)) + mood('caucasian', mouth_corner_puller=0.3)), **P)
make('coat', 'male', 'male_casualsuit05', 'shoes02', 'short04', 'young_african_male', light=1.35, beard=0.55, build=dict(race='african', age=0.1, face=one(head=dict(oval=0.4), nose=dict(scale_horiz_decr=0.3)) + mood('african', mouth_corner_puller=0.35)), cut=-1.6, **P)
make('shirt', 'male', 'male_casualsuit03', 'shoes01', 'short01', 'middleage_caucasian_male', beard=0.95, eyes='green', build=dict(age=0.4, weight=0.35, face=one(head=dict(square=0.5), nose=dict(hump_incr=0.4, scale_depth_incr=0.3))), **P)
make('work', 'male', 'male_worksuit01', 'shoes02', 'short02', 'middleage_asian_male', beard=0.25, build=dict(race='asian', age=0.3, face=one(head=dict(round=0.4), chin=dict(prominent_incr=0.3)) + mood('asian', mouth_corner_puller=0.25)), **P)
make('old', 'male', 'male_casualsuit06', 'shoes04', None, 'old_caucasian_male', bald=True, beard=0.3, eyes='ice', build=dict(age=0.85, weight=0.5, face=one(nose=dict(volume_incr=0.4), chin=dict(height_decr=0.2))), **P)
make('suit', 'male', 'toigo_male_double-breasted_suit', 'shoes03', 'short04', 'middleage_caucasian_male', eyes='brownlight', build=dict(age=0.25, face=one(head=dict(rectangular=0.5), chin=dict(cleft_incr=0.4))), top='diffuse', **P)
make('tail', 'female', 'female_casualsuit01', 'shoes06', 'ponytail01', 'young_caucasian_female', eyes='blue', build=dict(age=0.15, face=one(nose=dict(scale_horiz_decr=0.3)) + mood('caucasian', mouth_corner_puller=0.45)), **P)
make('long', 'female', 'male_casualsuit05', 'shoes05', 'long01', 'young_asian_female', build=dict(race='asian', age=0.15, face=one(head=dict(oval=0.4)) + mood('asian', mouth_corner_puller=0.3)), cut=-1.6, puff=4, **P)
make('skirt', 'female', 'female_elegantsuit01', 'shoes04', 'toigo_curled_under_bob', 'middleage_caucasian_female', eyes='green', build=dict(age=0.3, face=one(head=dict(diamond=0.3), nose=dict(point_up=0.3))), **P)
make('afro', 'female', 'male_casualsuit06', 'shoes06', 'afro01', 'young_african_female', light=1.35, build=dict(race='african', age=0.15, face=one(head=dict(oval=0.3)) + mood('african', mouth_corner_puller=0.5)), **{**P, 'levels': curly})
make('bob', 'female', 'male_casualsuit03', 'shoes01', 'bob02', 'old_caucasian_female', eyes='grey', build=dict(age=0.75, weight=0.3, face=one(head=dict(round=0.4)) + mood('caucasian', mouth_corner_puller=0.35)), **P)
make('bun', 'female', 'female_casualsuit01', 'shoes05', 'rehmanpolanski_hair_bun_brown', 'young_caucasian_female2', eyes='brownlight', build=dict(age=0.2, weight=0.4, face=one(head=dict(invertedtriangular=0.3)) + mood('caucasian', mouth_corner_puller=0.25)), **P)
save('people')
