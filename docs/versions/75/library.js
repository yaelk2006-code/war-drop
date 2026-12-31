window.WD_DOLL=/[?&]doll\b/.test(location.search); /* avatar is off; add ?doll to the address to preview it, or set true to bring it back */
document.documentElement.classList.toggle('no-doll',!window.WD_DOLL);
/* war-drop closet library. To add an item: put its photos in closet/ and add one line here.
   img = front photo shown in the closet; views = [label, photo] pairs shown inside the item. */
window.WD_ONLY_LIB=true; /* false = show the older closet photos again */
window.WD_LIB=[
  {id:'lib_shirt_satin_cream',layer:'blouse',img:'closet/shirt_satin_cream.webp',name:'חולצת סאטן קרם עם קשירה',kind:'shirt',color:'beige',tags:[],pat:false,
   views:[['חזית','closet/shirt_satin_cream_front.webp'],['גב','closet/shirt_satin_cream_back.webp'],['תקריב','closet/shirt_satin_cream_close.webp']]},
  {id:'lib_dress_pink_bow',layer:'dressp',img:'closet/dress_pink_bow.webp',name:'שמלה ורודה עם קשירה',kind:'maxidress',color:'pink',tags:[],pat:false,
   views:[['חזית','closet/dress_pink_bow_front.webp'],['גב','closet/dress_pink_bow_back.webp'],['תקריב','closet/dress_pink_bow_close.webp']]},
  {id:'lib_dress_black',layer:'dressb',img:'closet/dress_black.webp',name:'שמלה שחורה עם שרוולים לבנים',kind:'minidress',color:'black',tags:[],pat:false,
   views:[['חזית','closet/dress_black_front.webp'],['גב','closet/dress_black_back.webp'],['תקריב','closet/dress_black_close.webp']]},
  {id:'lib_dress_green',img:'closet/dress_green.webp',name:'שמלה ירוקה עם רוכסן',kind:'minidress',color:'olive',tags:[],pat:false,
   views:[['חזית','closet/dress_green_front.webp'],['גב','closet/dress_green_back.webp'],['תקריב','closet/dress_green_close.webp']]},
  {id:'lib_skirt_croc',img:'closet/skirt_croc.webp',name:'חצאית עור תנין שחורה',kind:'skirt',color:'black',layer:'skirt',tags:[],pat:false,
   views:[['חזית','closet/skirt_croc_front.webp'],['גב','closet/skirt_croc_back.webp'],['תקריב','closet/skirt_croc_close.webp']]},
  {id:'lib_boots_patent',img:'closet/boots_patent.webp',name:'מגפי לכה שחורים',kind:'kneeboots',color:'black',layer:'boots',tags:[],pat:false,
   views:[['חזית','closet/boots_patent_front.webp'],['גב','closet/boots_patent_back.webp'],['תקריב','closet/boots_patent_close.webp']]},
  {id:'lib_jacket_pink',img:'closet/jacket_pink.webp',name:'ז׳קט ורוד',kind:'jacket',color:'pink',tags:[],pat:false,
   views:[['חזית','closet/jacket_pink_front.webp'],['גב','closet/jacket_pink_back.webp'],['תקריב','closet/jacket_pink_close.webp']]}
];
