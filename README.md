# war-drop – ארון חכם עם בובת תלת־ממד

אפליקציית ארון בגדים עם בובה תלת־ממדית של יעל.

## מה יש בריפו
- `docs/` – עמוד תצוגה של הבובה בתלת־ממד (`index.html` + `doll.glb`). אפשר לפרסם אותו כאתר דרך GitHub Pages.
- `docs/app/` – האפליקציה עצמה, מפוצלת לקבצים: `index.html`, `app.css`, `app.js` (הקוד), `avdata.js` (נתוני הבובה והבגדים הכבדים), ותיקיות `face/`, `closet/`, `avatar/`.

## איך עובדות שתיים על אותו ריפו
1. לפני שמתחילות: `git pull`.
2. כל אחת עובדת על ענף משלה: `git checkout -b שם-הענף`.
3. אחרי עבודה: `git add -A && git commit -m "מה שונה" && git push -u origin שם-הענף`.
4. פותחות Pull Request ב־GitHub, ומאחדות לענף `main` אחרי שבדקו.
5. ה־Claude של כל אחת עובד על אותו ריפו, ולכן ההוראה הקבועה: לפני עריכה למשוך, ואחרי עריכה לדחוף.

## פרסום האתר (GitHub Pages)
Settings > Pages > Source: Deploy from a branch > Branch: `main` / folder: `/docs` > Save.

## האפליקציה באתר
אחרי הפעלת Pages: https://yaelk2006-code.github.io/war-drop/app/

לעריכת הקוד – עורכים `docs/app/app.js` או `docs/app/app.css`. אל תערכו את `avdata.js` ידנית, הוא קובץ נתונים ענק.
