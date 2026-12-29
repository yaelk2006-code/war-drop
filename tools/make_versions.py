#!/usr/bin/env python3
"""Rebuild docs/versions/: one openable copy of the app per listed commit.
Add a line to V (newest first) and run from the repo root. Heavy files (avatar data, photos, fonts) are shared with docs/app."""
import subprocess,re,os,html,shutil
V=[ # number, commit, date, title
 (64,'a9770fa','29.12.2026','מספר הפריטים מעל מסנני הצבע; כותרת הלוק משתנה לפי הלוק'),
 (63,'da4db8c','29.12.2026','רווח בין הברכה והתאריך לשפת המסך'),
 (62,'b876768','29.12.2026','שורת הברכה ושורת התאריך צמודות'),
 (61,'3052806','29.12.2026','ברכה ותאריך משמאל; פינות מעוגלות לקטגוריה; בלי לשוניות ובלי תמונת מקום; לחיצה בחוץ סוגרת הסבר'),
 (60,'64fad41','29.12.2026','הברכה צמודה ללוגו מימין'),
 (59,'89d37e2','29.12.2026','שורת חיפוש כמלבן מעוגל; פריט חדש בלי מסגרת וקטן יותר'),
 (58,'9a3a358','29.12.2026','הכפתור כתוב "חיפוש לפי מיקום"'),
 (57,'aa09c03','29.12.2026','הודעות קופצות אלגנטיות בלי שחור'),
 (56,'b85c487','29.12.2026','מקום כמלבן ארוך ממורכז; פריט חדש והרכבה ידנית קטנים ושקטים'),
 (55,'6dd7bc2','29.12.2026','ארון: פריט חדש מעל הרכבה ידנית, שניהם כפתורים, מונה פריטים קטן'),
 (54,'c5be6db','29.12.2026','קווי ההפרדה בשורת הכפתורים התחתונה ישרים'),
 (53,'b73837f','29.12.2026','מקום כקטגוריה ברשימת הקטגוריות'),
 (52,'0c41fb5','29.12.2026','תנועות בובה: אצבע אחת מסובבת, שתיים מזיזות, צביטה מגדילה'),
 (51,'35f5002','29.12.2026','בובות קטנות קרובות לאמצע, הלב והחץ בקצה'),
 (50,'91d70dd','29.12.2026','כל הריבועים בפינות רכות כמו שדה השם'),
 (49,'a139f10','29.12.2026','מקום בתוך החיפוש כקטגוריה: בארון / מקום'),
 (48,'1034117','29.12.2026','הבובות הקטנות: סילואטה אטומה בלי מסגרת'),
 (47,'e2d8648','29.12.2026','לחיצה על חץ הסיבוב מחזירה את הבובה לברירת מחדל'),
 (46,'73d6b3b','29.12.2026','הבובות הקטנות על רקע בהיר'),
 (45,'9406345','29.12.2026','לב וחץ סיבוב אחד מעל השני, נמוך, לצד הבובה הקטנה'),
 (44,'c7d38b3','29.12.2026','הוסר הקו מתחת לכותרת במסך הבית'),
 (43,'6ea49bc','29.12.2026','הבובות הקטנות מעל הטקסט בשקיפות'),
 (42,'f09b577','29.12.2026','הבובות הקטנות משני הצדדים חזרו (מעבר בין לוקים)'),
 (41,'761040a','29.12.2026','הודעות קופצות בחום הפלטה, הודעת חיפוש מקום ברורה'),
 (40,'a0304d2','29.12.2026','הרכבה ידנית גדולה בימין מעל החיפוש (תיקון)'),
 (39,'4977ac9','29.12.2026','לב ואייקון סיבוב אחד מתחת לשני'),
 (38,'6b36938','29.12.2026','ידיים רפויות לבובה, הזזה לכל כיוון, ההסברים בתוך הטלפון, לב שמורים, הרכבה ידנית גדולה'),
 (37,'500af2c','29.12.2026','הטמפרטורה בימין, ליד התאריך'),
 (36,'5e862fa','29.12.2026','גרירת הבובה לכל הכיוונים כשהיא מוגדלת'),
 (35,'1417189','29.12.2026','טמפרטורה אמיתית במסך הבית, בלי מספר מומצא'),
 (34,'c914a8d','29.12.2026','זום לבובה בגלגלת ובצביטה'),
 (33,'77dd7c6','29.12.2026','מתג תצוגות: אחד מתחת לשני, מספרים בלבד, שם רק לפעילה'),
 (32,'96bb408','29.12.2026','מספור הפריטים מימין'),
 (31,'457be06','29.12.2026','הוסר "דלגי בינתיים"; הערת הפרטיות צמודה לכותרת התמונה'),
 (30,'417d633','29.12.2026','מסך תמונת גוף מלא: מרכוז, הערת פרטיות מתחת לכותרת, בלי אייקון'),
 (29,'8ccf4f8','29.12.2026','צבעי עיניים בגריד 3×2 וכפתור תמונה אחד'),
 (28,'02b07aa','29.12.2026','כפתורים ראשיים בחום של הפלטה, בלי שחור'),
 (27,'188585b','29.12.2026','דלגי בינתיים בלי קו תחתון'),
 (26,'47b2591','29.12.2026','שדות תאריך הלידה: פינות רכות וחץ רחוק מהקצה'),
 (25,'5a66772','29.12.2026','שלבים ודילוג משמאל, חזרה מימין'),
 (24,'46c38f9','29.12.2026','חזרה מעל הכול במסך הפתיחה'),
 (23,'9ce668e','29.12.2026','דלגי על הכול מתחת לשלבים'),
 (22,'2514291','29.12.2026','גלגלת עכבר ומקשי + ו־ - לשינוי גודל בעריכה, וכפתור חזרה בלי ריבוע'),
 (21,'75b6d8d','29.12.2026','מסך הפתיחה: שלבים מיושרים ימינה, בלי קווים, חץ קצר, לוגו ושורות באמצע'),
 (20,'f27275d','29.12.2026','השורה במסך הפתיחה צמודה ללוגו'),
 (19,'0e4edee','29.12.2026','הזזה והגדלה של הבובה, מעבר 01 02 בארון וגלילה כמו בסרטון, מסך פריט מיושר'),
 (18,'0464d39','29.12.2026','בובה שחורה במרכז, הבהרה במעבר עכבר, קטגוריות מסודרות בארון'),
 (17,'2505d3f','29.12.2026','משפטים טבעיים, כפתור סימן שאלה, גרעין בתמונות ושני פריטים חדשים'),
 (16,'e82a27b','29.12.2026','בלי המילה כהה, והבובה לפני הטקסט (בתצוגה מקדימה)'),
 (15,'a563ff8','29.12.2026','משפט הלוק בענק, עיצוב מגזיני, ותיקון הארון שהתרוקן'),
 (14,'d1d70d0','29.12.2026','מסך ראשי בלי הבובה, זמנית'),
 (13,'d40bfae','29.12.2026','לוגו wd, נרקיס חדש וכותרות צמודות לטקסט'),
 (12,'7b35111','29.12.2026','מסך פתיחה מעודן: אייקונים בלי מסגרת וכפתור טקסט עם חץ'),
 (11,'268c512','29.12.2026','צבעים: לבן f0f0f0 וטקסט 6b1b05'),
 (10,'db1b5f8','29.12.2026','תמונות הפריט עם חיצים בצדדים'),
 (9,'32239f3','29.12.2026','מאגר בגדים חדש: חזית, גב ותקריב'),
 (8,'a235905','29.12.2026','מצב עריכה לכל אלמנט, ותצוגה מפוזרת כענן'),
 (7,'904a2af','29.12.2026','בלי כפתור הסגנון האחר'),
 (6,'21f933e','28.12.2026','עריכה בסיסית על כל אלמנט'),
 (5,'d2b822f','28.12.2026','גופנים: Canela ונרקיס טקסט'),
 (4,'f1c7ac3','28.12.2026','מצב עריכה ראשון'),
 (3,'913145d','27.12.2026','חיפוש מקום בתוך "הלוק" ומשפט מתחת לדמות'),
 (2,'4e71b4b','27.12.2026','סינון לפי צבע ותמונת מקום ברקע'),
 (1,'b4165a9','26.12.2026','הגרסה הראשונה ב-GitHub'),
]
def show(c,p):
    r=subprocess.run(['git','show',f'{c}:{p}'],capture_output=True);return r.stdout.decode('utf8') if r.returncode==0 else None
out='docs/versions'
for n,c,d,t in V:
    dst=f'{out}/{n}';shutil.rmtree(dst,ignore_errors=True);os.makedirs(dst)
    for f in ('app.js','edit.js','library.js','cloud.js','itemview.js','mannequin.js','editorial.css'):
        s=show(c,'docs/app/'+f)
        if s is not None: open(f'{dst}/{f}','w',encoding='utf8').write(s.replace('url(grain.png)','url(../../app/grain.png)'))
    open(f'{dst}/app.css','w',encoding='utf8').write(show(c,'docs/app/app.css').replace('url(fonts/','url(../../app/fonts/'))
    h=show(c,'docs/app/index.html')
    # each version keeps its own saved data, so opening an old one never touches the current app
    iso="<script>(function(){var P=Storage.prototype,k='v%d:',g=P.getItem,s=P.setItem,r=P.removeItem;P.getItem=function(a){return g.call(this,k+a)};P.setItem=function(a,b){return s.call(this,k+a,b)};P.removeItem=function(a){return r.call(this,k+a)}})();</script>"%n
    h=re.sub(r'(href|src)="(app\.css|editorial\.css|app\.js|edit\.js|library\.js|cloud\.js|itemview\.js|mannequin\.js)(\?v=\d+)?"',lambda m:f'{m[1]}="../versions/{n}/{m[2]}"',h)
    h=h.replace('<meta charset="utf-8">','<meta charset="utf-8">\n<base href="../../app/">\n'+iso,1).replace('<title>war-drop</title>',f'<title>war-drop גרסה {n}</title>')
    open(f'{dst}/index.html','w',encoding='utf8').write(h)
li=''.join(f'<li><a href="{n}/"><b>{n}</b><span>{html.escape(t)}</span><time>{d}</time></a></li>' for n,c,d,t in V)
open(out+'/index.html','w',encoding='utf8').write(f'''<!DOCTYPE html>
<html lang="he" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>גרסאות war-drop</title>
<style>@font-face{{font-family:'Narkiss Text';src:url(../app/fonts/NarkissText-Regular.woff2)}}@font-face{{font-family:'Canela HLAR';src:url(../app/fonts/CanelaHLAR-Light.woff2)}}
body{{margin:0;background:#f5f5f3;color:#111;font:400 17px/1.45 'Narkiss Text',sans-serif}}main{{max-width:640px;margin:0 auto;padding:48px 20px 64px}}h1{{font:300 40px/1.1 'Canela HLAR',serif;margin:0 0 8px}}p{{margin:0 0 28px;color:#555}}ul{{list-style:none;margin:0;padding:0;border-top:1px solid #111}}
li a{{display:grid;grid-template-columns:44px 1fr auto;gap:12px;align-items:baseline;padding:16px 0;border-bottom:1px solid #d5d5d0;color:inherit;text-decoration:none}}li a:hover span,li a:focus-visible span{{text-decoration:underline;text-underline-offset:4px}}b{{font:300 26px/1 'Canela HLAR',serif}}time{{color:#666;font-size:14px}}</style></head>
<body><main><h1>גרסאות war-drop</h1><p>לחיצה פותחת את האפליקציה כפי שהייתה באותה גרסה. <a href="../app/" style="color:inherit">הגרסה הנוכחית</a></p><ul>{li}</ul></main></body></html>''')
