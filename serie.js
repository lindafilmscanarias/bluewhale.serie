/* avances.js */
window.bwAvances = {
  "3": {
    "start": 0,
    "fps": 24,
    "width": 1112,
    "height": 834
  },
  "4": {
    "start": 47,
    "fps": 30,
    "width": 1440,
    "height": 1080
  },
  "5": {
    "start": 57.75,
    "fps": 24,
    "width": 1112,
    "height": 834
  },
  "6": {
    "start": 11,
    "fps": 24,
    "width": 1112,
    "height": 834
  },
  "7": {
    "start": 19,
    "fps": 30,
    "width": 1920,
    "height": 1080
  }
};

;

/* config.js */
// Solo se solicita el episodio completo cuando se elige verlo.
window.previewMode = true;
window.igProfile = "https://www.instagram.com/bluewhale.project_/";
// Copia aquí los enlaces permanentes de los reels, por número de episodio.
window.reels = {1:"",2:"",3:"",4:"",5:"",6:"",7:"",8:""};
window.seriesSources = {};
for(let n=1;n<=8;n++){
 const video=!!window.bwAvances[n], reel=window.reels[n];
 window.seriesSources[n]={
   src:video?'media/avance0'+n+'.mp4':'',full:video?'media/0'+n+'.mp4':'',
   meta:video?{width:n===7?640:480,height:360,fps:[4,7].includes(n)?15:12}:null,
   ig:reel||window.igProfile, direct:!!reel
 };
}
window.episodes = [
  { title:'La cámara perdida', desc:'¿Quién grabó la primera cinta?', start:0, end:null },
  { title:'La orden oculta', desc:'¿Qué ocultan las monjas?', start:0, end:null },
  { title:'El portal', desc:'La puerta da a otro mundo.', start:0, end:51.833, fps:24, aspect:4/3 },
  { title:'El otro lado', desc:'Uno cruza. ¿Cómo se vuelve?', start:0, end:63.1, fps:30, aspect:4/3 },
  { title:'Atrapados', desc:'Dani intenta explicar dónde está. La llamada se corta.', start:0, end:70.7083, fps:24, aspect:4/3 },
  { title:'Los de blanco', desc:'Mira quiénes aparecen cuando Dani sale de la iglesia.', start:0, end:48.625, fps:24, aspect:4/3 },
  { title:'Episodio 07', desc:'Se despierta en el campo. Frente a la puerta, pide silencio.', start:0, end:50.733, fps:30, aspect:16/9 },
  { title:'Episodio 08', desc:'El vídeo de Dani. Una diadema. Y un sonido que viene del túnel.', start:0, end:null }
];
