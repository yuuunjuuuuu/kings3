// Production adapter: replace with the project's server-side membership lookup.
// Never authorize from localStorage, request parameters or an unverified cookie.
async function approvedMember(req){ return false; }
module.exports=async function(req,res){
 res.setHeader('Cache-Control','private, no-store');
 res.setHeader('Vary','Cookie, Authorization');
 const area=new URL(req.url,'https://localhost').searchParams.get('area');
 if(req.method!=='GET'||!['news','archive','community','service','recruit'].includes(area))return res.status(404).end();
 try{
   if(await approvedMember(req)!==true)return res.status(403).end();
   const data=JSON.parse(process.env['KCDA_PRIVATE_'+area.toUpperCase()]||'null');
   if(!Array.isArray(data))return res.status(503).end();
   const visible=area==='news'?data.filter(x=>x.status==='published'&&Date.parse(x.publishedAt)<=Date.now()):data;
   return res.status(200).json(visible);
 }catch{return res.status(503).end()}
};
