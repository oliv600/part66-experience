// Fonction serveur (Vercel) : reçoit une image, interroge l’API Claude, renvoie les lignes en JSON.
// Variables d’environnement : ANTHROPIC_API_KEY (obligatoire), APP_CODE (recommandé),
// CLAUDE_MODEL et ANTHROPIC_VERSION (optionnelles).
const PROMPT=(owner)=>`Tu lis la photo d’un techlog ou d’un workorder de maintenance aéronautique. Extrais chaque tâche de maintenance visible pour préparer un carnet d’expérience Part-66.
Titulaire du carnet : « ${owner||'inconnu'} ».
Réponds UNIQUEMENT par un objet JSON : {"aircraft_type":"B737-400 / CFM56-3C|B737-800 / CFM56-7B|B747-400 / GE CF6|B747-400 / PW 4000|B757-200/300 / PW 2000|B757-200/300 / RR RB211|B767-200/300/400 / GE CF6|","rows":[{"date":"JJ/MM/AAAA","reg":"immatriculation","ata":"chapitre ATA sur 2 chiffres","task":"texte exact de la tâche, copié tel qu’écrit sur le document","act":"FOT|SGH|R/I|MEL|TS|","bl":"Base|Line|","role":"Perform|Supervise|Release|","chk":boolean}]}.
Règles : n’invente rien, laisse "" ce qui n’est pas lisible. task : recopie mot pour mot le texte de la tâche ou de l’action corrective effectuée, exactement comme il est écrit (abréviations, majuscules, fautes, références et numéros inclus), sans résumer, traduire, corriger ni reformuler ; si un mot est illisible, écris [illisible] à sa place et mets chk à true. act : FOT = test fonctionnel/opérationnel, SGH = servicing/ground handling, R/I = dépose/repose, MEL = report/levée de défaut MEL, TS = dépannage. role : renseigne-le seulement si un nom, une signature ou un tampon correspond au titulaire, sinon "". chk = true quand une valeur est incertaine (écriture illisible, déduction de ta part). aircraft_type : exactement l’une des valeurs proposées, "" si absent ou incertain.`;

module.exports=async(req,res)=>{
  if(req.method!=='POST'){res.status(405).json({error:'POST uniquement'});return}
  const code=process.env.APP_CODE;
  if(code&&req.headers['x-app-code']!==code){res.status(401).json({error:'Code d’accès incorrect'});return}
  const key=process.env.ANTHROPIC_API_KEY;
  if(!key){res.status(500).json({error:'ANTHROPIC_API_KEY manquante côté serveur'});return}
  const{image,owner}=req.body||{};
  if(typeof image!=='string'||!image||image.length>6000000){res.status(400).json({error:'Image absente ou trop lourde'});return}
  try{
    const r=await fetch('https://api.anthropic.com/v1/messages',{
      method:'POST',
      headers:{'x-api-key':key,'anthropic-version':process.env.ANTHROPIC_VERSION||'2026-10-21','content-type':'application/json'},
      body:JSON.stringify({
        model:process.env.CLAUDE_MODEL||'claude-sonnet-5-5',
        max_tokens:4000,
        messages:[{role:'user',content:[
          {type:'image',source:{type:'base64',media_type:'image/jpeg',data:image}},
          {type:'text',text:PROMPT(String(owner||'').slice(0,100))}
        ]}]
      })
    });
    const j=await r.json();
    if(!r.ok){res.status(r.status===429?429:502).json({error:(j.error&&j.error.message)||'Erreur API'});return}
    const txt=(j.content||[]).filter(b=>b.type==='text').map(b=>b.text).join('');
    const m=txt.match(/\{[\s\S]*\}/);
    if(!m){res.status(502).json({error:'Réponse illisible'});return}
    res.status(200).json(JSON.parse(m[0]));
  }catch(e){res.status(502).json({error:'Échec de la lecture'})}
};
