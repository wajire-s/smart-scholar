import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
const cors={"Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"authorization, x-client-info, apikey, content-type","Access-Control-Allow-Methods":"POST, OPTIONS"};
const json=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers:{...cors,"Content-Type":"application/json"}});
function loginEmail(id:string){const bytes=new TextEncoder().encode(id.trim());const local=Array.from(bytes,b=>b.toString(16).padStart(2,"0")).join("");if(!local)throw new Error("The learner has no valid Learner ID.");return `${local}@parents.smartscholar.test`;}
Deno.serve(async req=>{
 if(req.method==="OPTIONS")return new Response("ok",{headers:cors});
 if(req.method!=="POST")return json({ok:false,error:"Method not allowed."},405);
 try{
  const url=Deno.env.get("SUPABASE_URL")!,serviceKey=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const authHeader=req.headers.get("Authorization")||"";if(!authHeader.startsWith("Bearer "))return json({ok:false,error:"Sign in as a school administrator first."},401);
  const admin=createClient(url,serviceKey,{auth:{persistSession:false,autoRefreshToken:false}});
  const {data:authData,error:authError}=await admin.auth.getUser(authHeader.slice(7));if(authError||!authData.user)return json({ok:false,error:"Your session is invalid. Sign in again."},401);
  const {data:profile,error:profileError}=await admin.from("profiles").select("role,active").eq("id",authData.user.id).single();
  if(profileError||profile?.active!==true||!["administrator","head_teacher","deputy_head_teacher","bursar","secretary"].includes(profile.role))return json({ok:false,error:"You are not authorised to provision parent accounts."},403);
  const body=await req.json(),studentId=Number(body.student_id);if(!Number.isSafeInteger(studentId)||studentId<=0)return json({ok:false,error:"A valid student record is required."},400);
  const {data:student,error:studentError}=await admin.from("students").select("id,admission_no,first_name,middle_name,last_name").eq("id",studentId).single();if(studentError||!student)return json({ok:false,error:"Learner record was not found."},404);
  const learnerId=String(student.admission_no||"").trim();if(!learnerId)return json({ok:false,error:"This learner has no Learner ID. Assign one before creating portal access."},400);
  const {data:link,error:linkError}=await admin.from("student_guardians").select("guardian_id").eq("student_id",studentId).order("is_primary",{ascending:false}).limit(1).maybeSingle();if(linkError)throw linkError;if(!link)return json({ok:false,error:"Add the learner's guardian contact before creating the parent account."},400);
  const {data:existingAccount,error:accountError}=await admin.from("parent_portal_accounts").select("id,student_id").eq("student_id",studentId).maybeSingle();if(accountError)throw accountError;if(existingAccount){const {error:updateAccountError}=await admin.from("parent_portal_accounts").update({guardian_id:link.guardian_id}).eq("id",existingAccount.id);if(updateAccountError)throw updateAccountError;return json({ok:true,already_exists:true,student_id:studentId});}
  const {data:guardian,error:guardianError}=await admin.from("guardians").select("id,full_name").eq("id",link.guardian_id).single();if(guardianError||!guardian)return json({ok:false,error:"Guardian contact was not found."},404);
  const email=loginEmail(learnerId);
  const {data:created,error:createError}=await admin.auth.admin.createUser({email,password:learnerId,email_confirm:true,user_metadata:{full_name:guardian.full_name,account_type:"parent",learner_id:learnerId}});
  if(createError||!created.user)return json({ok:false,error:createError?.message||"Could not create the parent login."},400);
  const userId=created.user.id;
  const {error:profileUpsertError}=await admin.from("profiles").upsert({id:userId,full_name:guardian.full_name,role:"parent",active:true},{onConflict:"id"});
  if(profileUpsertError){await admin.auth.admin.deleteUser(userId);throw profileUpsertError;}
  const {error:insertError}=await admin.from("parent_portal_accounts").insert({student_id:studentId,guardian_id:guardian.id,user_id:userId});
  if(insertError){await admin.auth.admin.deleteUser(userId);if(insertError.code==="23505")return json({ok:true,already_exists:true,student_id:studentId});throw insertError;}
  return json({ok:true,student_id:studentId,login_learner_id:learnerId,message:"Parent portal account created automatically. Username and password are both the Learner ID."});
 }catch(error){console.error("create-parent-account error",error);return json({ok:false,error:error instanceof Error?error.message:"Unexpected server error."},500);}
});
