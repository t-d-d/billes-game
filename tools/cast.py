# who there is: read by people.py
def dyed(c):
    # a plain cloth in one colour, with the weave and the folds left in
    def f(im):
        a = np.asarray(im, 'f4').copy(); a[..., :3] *= np.array([int(c[i:i + 2], 16) for i in (1, 3, 5)], 'f4') / 255 * 1.12
        return Image.fromarray(np.uint8(np.clip(a, 0, 255)))
    return f


make('rider', 'male', 'male_casualsuit04', 'shoes05', skin='young_african_male', size=(1024, 1024), levels=((4600, 1712, 1500, 0, 160, 0, 2600),), folds=0.8, normal=True, build=dict(race='african', muscle=1, weight=0.2, broad=1, face=[(f'armslegs/{s}-{m}-muscle-incr', k) for s in 'lr' for m, k in (('upperarm', 0.8), ('upperarm-shoulder', 0.7), ('lowerarm', 0.7))] + [(f'torso/torso-{m}-incr', k) for m, k in (('vshape', 0.8), ('muscle-dorsi', 0.7), ('muscle-pectoral', 0.5))]), stature=1.8, dress=Vest)
save('rider')
near = (420, 1500, 400, 850, 160, 90, 1900)
middle = (150, 620, 160, 330, 60, 24, 620)
far = (70, 280, 60, 130, 0, 0, 170)
P = dict(levels=(near, middle, far), size=(512, 512), rough=0.22)
make('tee', 'male', 'male_casualsuit04', 'shoes05', 'short02', 'young_caucasian_male', build=dict(muscle=0.1), **P)
make('coat', 'male', 'male_casualsuit05', 'shoes02', 'short04', 'young_african_male', build=dict(race='african', age=0.1), cut=-1.6, **P)
make('shirt', 'male', 'male_casualsuit03', 'shoes01', 'short01', 'middleage_caucasian_male', build=dict(age=0.4, weight=0.35), **P)
make('work', 'male', 'male_worksuit01', 'shoes02', 'short02', 'middleage_asian_male', build=dict(race='asian', age=0.3), **P)
make('old', 'male', 'male_casualsuit06', 'shoes04', None, 'old_caucasian_male', build=dict(age=0.85, weight=0.5), **P)
make('suit', 'male', 'toigo_male_double-breasted_suit', 'shoes03', 'short04', 'middleage_caucasian_male', build=dict(age=0.25), top='diffuse', **P)
make('tail', 'female', 'female_casualsuit01', 'shoes06', 'ponytail01', 'young_caucasian_female', build=dict(age=0.15), **P)
make('long', 'female', 'male_casualsuit05', 'shoes05', 'long01', 'young_asian_female', build=dict(race='asian', age=0.15), cut=-1.6, **P)
make('skirt', 'female', 'female_elegantsuit01', 'shoes04', 'bob01', 'middleage_caucasian_female', build=dict(age=0.3), **P)
make('afro', 'female', 'male_casualsuit06', 'shoes06', 'afro01', 'young_african_female', build=dict(race='african', age=0.15), **P)
make('bob', 'female', 'male_casualsuit03', 'shoes01', 'bob02', 'old_caucasian_female', build=dict(age=0.75, weight=0.3), **P)
make('bun', 'female', 'female_casualsuit01', 'shoes05', 'rehmanpolanski_hair_bun_brown', 'young_caucasian_female2', build=dict(age=0.2, weight=0.4), **P)
save('people')
