# Shashank Subbaraman

[Mechanical engineering portfolio](https://shashankxsubba.github.io/) · University of Georgia

Selected work in spacecraft integration, mechanical design and robotics. The site uses static HTML, CSS, JavaScript and Three.js. No build tools are required.

## Local preview

Open `index.html` in a browser, or run `python3 -m http.server 8000` in this folder and visit [localhost](http://localhost:8000).

## Editing

- Edit the main sections in `index.html` and the filterable project list in `app.js`.
- Keep the résumé filename `Shashank_Subbaraman_Resume.pdf` to update both links at once.
- Adjust the layout in `style.css` and scrolling in `motion.js`. Motion can be disabled on the page.
- Scene scripts use browser meshes or illustrative geometry. The native CAD files are excluded. The glove and hand are visual reconstructions, and the MicroMouse model shows an earlier revision.

## Publishing

GitHub Pages serves the root of the main branch. Verify the homepage, résumé and 3D controls after an update.

Three.js is distributed under the MIT license in LICENSE-three.txt.

## Thermodynamics studies

The Computational engineering panel under At the bench adapts two MATLAB coursework models for the browser. Direct links are [gas turbine](https://shashankxsubba.github.io/#gas-turbine) and [cloud formation](https://shashankxsubba.github.io/#cloud-base). The interactive plots run locally in JavaScript and use no external services. The two MATLAB files are standalone versions of the models.

Run `turbineStudy(8)` or `parcelStudy(300,90)` in MATLAB to plot the reference cases. Assign the function result to a variable to inspect the data without opening figures. Keep `studies.js` and the MATLAB files in sync. The sampled Table A-17 data uses linear interpolation. At 8:1 and an ideal compressor, both cycle efficiencies should be about 42.13%. The reference parcel first reaches saturation at 0.22 km and 10 g/m³ at 1.51 km. These are simplified model outputs.
