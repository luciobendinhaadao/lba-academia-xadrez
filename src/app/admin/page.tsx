"use client";
import {useEffect,useState} from "react";
import {useRouter} from "next/navigation";
import {supabase} from "@/lib/supabase";

type Pedido={id:string;responsavel:string;telefone:string;bairro:string;idades:string;plano:string;status:string;created_at:string};
type Foto={id:string;titulo:string;legenda:string;categoria:string;url:string;storage_path:string|null;created_at:string};
export default function Admin(){
 const router=useRouter();
 const [email,setEmail]=useState("");const [password,setPassword]=useState("");
 const [logged,setLogged]=useState(false);const [loading,setLoading]=useState(true);
 const [tab,setTab]=useState("pedidos");const [pedidos,setPedidos]=useState<Pedido[]>([]);
 const [fotos,setFotos]=useState<Foto[]>([]);const [error,setError]=useState("");
 const [titulo,setTitulo]=useState("");const [legenda,setLegenda]=useState("");
 const [categoria,setCategoria]=useState("Aulas");const [ficheiro,setFicheiro]=useState<File|null>(null);
 const [uploading,setUploading]=useState(false);
 useEffect(()=>{if(!supabase){setLoading(false);return;}supabase.auth.getSession().then(({data})=>{setLogged(!!data.session);setLoading(false);if(data.session){load();loadFotos();}});},[]);
 async function load(){if(!supabase)return;const {data,error}=await supabase.from("inscricoes").select("*").order("created_at",{ascending:false});if(error)setError(error.message);else setPedidos(data||[]);}
 async function loadFotos(){if(!supabase)return;const {data,error}=await supabase.from("galeria").select("id,titulo,legenda,categoria,url,storage_path,created_at").eq("activo",true).order("created_at",{ascending:false});if(error)setError(error.message);else setFotos((data||[]) as Foto[]);}
 async function login(e:React.FormEvent){e.preventDefault();if(!supabase){setError("Configure as variáveis NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_ANON_KEY no Netlify.");return;}setLoading(true);setError("");const {error}=await supabase.auth.signInWithPassword({email,password});if(error)setError(error.message);else{setLogged(true);await load();await loadFotos();}setLoading(false);}
 async function logout(){await supabase?.auth.signOut();setLogged(false);router.refresh();}
 async function status(id:string,value:string){if(!supabase)return;const {error}=await supabase.from("inscricoes").update({status:value}).eq("id",id);if(error)setError(error.message);else load();}
 async function publicar(e:React.FormEvent){
  e.preventDefault();if(!supabase||!ficheiro){setError("Escolha uma fotografia antes de publicar.");return;}
  if(!ficheiro.type.startsWith("image/")||!["image/jpeg","image/png","image/webp"].includes(ficheiro.type)){setError("Formato não permitido. Use JPG, PNG ou WebP.");return;}
  if(ficheiro.size>5*1024*1024){setError("A fotografia deve ter no máximo 5 MB.");return;}
  setUploading(true);setError("");
  const ext=ficheiro.name.split(".").pop()?.toLowerCase()||"jpg";
  const path=Date.now()+"-"+Math.random().toString(36).slice(2)+"."+ext;
  const {error:uploadError}=await supabase.storage.from("lba-galeria").upload(path,ficheiro,{contentType:ficheiro.type,upsert:false});
  if(uploadError){setError("Falha ao carregar fotografia: "+uploadError.message);setUploading(false);return;}
  const {data:urlData}=supabase.storage.from("lba-galeria").getPublicUrl(path);
  const {error:insertError}=await supabase.from("galeria").insert({tipo:"imagem",titulo:titulo.trim(),legenda:legenda.trim(),categoria,url:urlData.publicUrl,storage_path:path,activo:true});
  if(insertError){await supabase.storage.from("lba-galeria").remove([path]);setError("A fotografia foi carregada, mas não foi publicada: "+insertError.message);}
  else{setTitulo("");setLegenda("");setCategoria("Aulas");setFicheiro(null);await loadFotos();setError("Fotografia publicada no site oficial.");}
  setUploading(false);
 }
 async function retirar(foto:Foto){
  if(!supabase||!window.confirm("Retirar esta fotografia da galeria pública?"))return;
  const {error}=await supabase.from("galeria").update({activo:false}).eq("id",foto.id);
  if(error){setError(error.message);return;}
  if(foto.storage_path)await supabase.storage.from("lba-galeria").remove([foto.storage_path]);
  await loadFotos();setError("Fotografia retirada da galeria.");
 }
 if(loading)return <div className="admin-shell"><div className="container">A carregar painel...</div></div>;
 return <div className="admin-shell"><div className="container"><a className="brand" href="/"><span className="brand-mark">♞</span><span>LBA <small style={{display:"block",fontSize:9}}>PAINEL DE ADMINISTRAÇÃO</small></span></a>
 {!logged?<div className="admin-card"><div className="eyebrow">Área reservada</div><h1 style={{fontFamily:"Georgia",color:"var(--green)"}}>Entrar no painel</h1><p className="muted">Acesso exclusivo à administração da LBA Academia de Xadrez.</p>{error&&<div className="notice">{error}</div>}<form onSubmit={login}><div className="field" style={{marginBottom:14}}><label>Email</label><input type="email" required value={email} onChange={e=>setEmail(e.target.value)}/></div><div className="field" style={{marginBottom:20}}><label>Palavra-passe</label><input type="password" required value={password} onChange={e=>setPassword(e.target.value)}/></div><button className="btn btn-primary" type="submit">Entrar</button></form><p className="form-note" style={{marginTop:20}}>O administrador deve ser criado em Supabase → Authentication → Users. Não existe registo público.</p></div>
 :<div className="admin-card" style={{maxWidth:"100%"}}><div className="admin-top"><div><div className="eyebrow">Gestão da academia</div><h1 style={{fontFamily:"Georgia",color:"var(--green)",margin:"8px 0"}}>Painel LBA</h1><p className="muted">Inscrições e conteúdos publicados no site.</p></div><button className="btn btn-outline" onClick={logout}>Terminar sessão</button></div>
 <div className="admin-tabs"><button className={tab==="pedidos"?"active":""} onClick={()=>setTab("pedidos")}>Inscrições ({pedidos.length})</button><button className={tab==="conteudos"?"active":""} onClick={()=>setTab("conteudos")}>Fotografias ({fotos.length})</button><button className={tab==="planos"?"active":""} onClick={()=>setTab("planos")}>Planos</button></div>
 {error&&<div className="notice">{error}</div>}
 {tab==="pedidos"&&<><div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:15}}><h2 style={{color:"var(--green)"}}>Pedidos recebidos</h2><button className="btn btn-outline" onClick={load}>Actualizar</button></div><div className="table-wrap"><table><thead><tr><th>Encarregado</th><th>Contacto</th><th>Zona</th><th>Idade(s)</th><th>Plano</th><th>Estado</th><th>Acção</th></tr></thead><tbody>{pedidos.map(p=><tr key={p.id}><td>{p.responsavel}</td><td>{p.telefone}</td><td>{p.bairro}</td><td>{p.idades}</td><td>{p.plano}</td><td><select value={p.status||"Novo"} onChange={e=>status(p.id,e.target.value)}><option>Novo</option><option>Contactado</option><option>Matriculado</option></select></td><td><a className="btn btn-primary" style={{padding:"8px 10px",fontSize:11}} href={"https://wa.me/"+p.telefone.replace(/\D/g,"")+"?text="+encodeURIComponent("Olá "+p.responsavel+", estamos a contactar sobre o seu pedido de inscrição na LBA Academia de Xadrez.")} target="_blank" rel="noreferrer">WhatsApp</a></td></tr>)}</tbody></table>{pedidos.length===0&&<p className="muted">Ainda não existem pedidos de inscrição.</p>}</div></>}
 {tab==="conteudos"&&<><h2 style={{color:"var(--green)"}}>Publicar fotografias</h2><p className="muted">As fotografias publicadas aqui aparecem automaticamente na galeria do site oficial.</p><form className="form-card" onSubmit={publicar} style={{margin:"18px 0 28px"}}><div className="form-grid"><div className="field"><label>Título da fotografia *</label><input required value={titulo} onChange={e=>setTitulo(e.target.value)} placeholder="Ex.: Aula de iniciação"/></div><div className="field"><label>Categoria</label><select value={categoria} onChange={e=>setCategoria(e.target.value)}><option>Aulas</option><option>Alunos</option><option>Torneios</option><option>Eventos</option><option>Resultados</option></select></div><div className="field full"><label>Legenda (opcional)</label><input value={legenda} onChange={e=>setLegenda(e.target.value)} placeholder="Uma breve descrição da fotografia"/></div><div className="field full"><label>Escolher fotografia (JPG, PNG ou WebP · máximo 5 MB) *</label><input type="file" accept="image/jpeg,image/png,image/webp" required onChange={e=>setFicheiro(e.target.files?.[0]||null)}/></div><div className="field full"><button className="btn btn-primary" type="submit" disabled={uploading}>{uploading?"A publicar fotografia...":"Publicar no site ↗"}</button></div></div></form><div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:15}}><h2 style={{color:"var(--green)"}}>Galeria publicada</h2><button className="btn btn-outline" onClick={loadFotos}>Actualizar</button></div><div className="gallery-grid">{fotos.map(f=><article className="gallery-card" key={f.id} style={{height:"auto",background:"#fff",border:"1px solid var(--line)"}}><img src={f.url} alt={f.titulo} style={{height:170}}/><div style={{padding:12}}><strong style={{color:"var(--green)"}}>{f.titulo}</strong><p className="muted" style={{fontSize:12}}>{f.categoria}{f.legenda?" · "+f.legenda:""}</p><button className="btn btn-outline" style={{padding:"8px 12px",fontSize:12}} onClick={()=>retirar(f)}>Retirar do site</button></div></article>)}</div>{fotos.length===0&&<p className="muted">Ainda não há fotografias publicadas.</p>}</>}
 {tab==="planos"&&<div><h2 style={{color:"var(--green)"}}>Planos activos</h2>{plansView()}</div>}
 </div>}
 </div></div>;
}
function plansView(){return <div className="table-wrap"><table><thead><tr><th>Plano</th><th>Mensalidade</th><th>Frequência</th><th>Duração</th></tr></thead><tbody><tr><td>Individual</td><td>45.000 Kz</td><td>2x semana</td><td>1h</td></tr><tr><td>Pacote Mangolé</td><td>75.000 Kz</td><td>2x semana</td><td>1h30</td></tr><tr><td>Pacote Família</td><td>100.000 Kz</td><td>2x semana</td><td>2h</td></tr></tbody></table></div>}
