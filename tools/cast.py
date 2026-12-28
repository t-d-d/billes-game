# who there is: read by people.py
def dyed(c):
    # a plain cloth in one colour, with the weave and the folds left in
    def f(im):
        a = np.asarray(im, 'f4').copy(); a[..., :3] *= np.array([int(c[i:i + 2], 16) for i in (1, 3, 5)], 'f4') / 255 * 1.12
        return Image.fromarray(np.uint8(np.clip(a, 0, 255)))
    return f


make('rider', 'male', 'male_casualsuit04', 'shoes05', skin='young_caucasian_male', size=(1024, 1024), levels=((1500, 3200, 1600, 0, 0, 0), (500, 1100, 300, 0, 0, 0)), strip=True, folds=0.7, normal=True, build=dict(muscle=0.45, weight=-0.15), stature=1.79, extra=dyed('#2c2e33'), rough=0.34)
save('rider')
