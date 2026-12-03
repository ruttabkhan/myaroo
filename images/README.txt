Put your photos in this `images` folder (for example: `photo1.jpg`, `photo2.png`, `us.webp`).

Then open `index.html` and add `style="--photo:url('images/your-file.jpg')"` to any photo frame:

1. Posts (`.ig-photo`):
   <div class="ig-photo" style="--photo:url('images/photo1.jpg')"><span>YOUR PHOTO HERE</span></div>

2. Polaroids, Mosaic, Film strip, or Profile grid (`.ph`):
   <div class="ph" style="--photo:url('images/photo2.jpg')"></div>
   <div class="ph m1" style="--photo:url('images/photo3.jpg')"></div>

Tip: When `--photo` is added, the placeholder text/sparkle hides automatically and your picture fills the frame.
