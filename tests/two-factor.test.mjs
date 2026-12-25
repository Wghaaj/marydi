import {betterAuth} from 'better-auth';
import {memoryAdapter} from 'better-auth/adapters/memory';
import {admin,twoFactor} from 'better-auth/plugins';
import {createOTP} from '@better-auth/utils/otp';
import {base32} from '@better-auth/utils/base32';
import assert from 'node:assert/strict';
const db={customer:[],session:[],account:[],verification:[],twoFactor:[]};
const roles=admin();
const origin='http://localhost:3000';
const auth=betterAuth({baseURL:origin,secret:crypto.randomUUID(),user:{modelName:"customer"},database:memoryAdapter(db),plugins:[roles,twoFactor({issuer:'MaRyDi Candles'})],disabledPaths:Object.values(roles.endpoints).map(e=>e.path),emailAndPassword:{enabled:true,minPasswordLength:12}});
const jar=new Map();
async function post(path,body,status=200){
 const res=await auth.handler(new Request(origin+'/api/auth/'+path,{method:'POST',headers:{'content-type':'application/json',origin,cookie:[...jar].map(([k,v])=>k+'='+v).join('; ')},body:JSON.stringify(body)}));
 for(const item of res.headers.getSetCookie()){const [k,v]=item.split(';')[0].split('=');if(v)jar.set(k,v);else jar.delete(k)}
 const result=await res.json().catch(()=>({}));
 assert.equal(res.status,status,path+' '+(result.code||''));
 return result;
}
const account={email:'demo@example.org',password:crypto.randomUUID()};
await post('sign-up/email',{...account,name:'Demo'});
const setup=await post('two-factor/enable',{password:account.password});
const secret=new TextDecoder().decode(base32.decode(new URL(setup.totpURI).searchParams.get('secret')));
await post('two-factor/verify-totp',{code:await createOTP(secret).totp()});
await post('sign-out',{});
async function challenge(){
 const login=await post('sign-in/email',account);
 assert.equal(login.twoFactorRedirect,true);
 assert.equal(db.session.length,0);
}
await challenge();
await post('two-factor/verify-backup-code',{code:setup.backupCodes[0]});
await post('sign-out',{});
await challenge();
await post('two-factor/verify-backup-code',{code:setup.backupCodes[0]},401);
console.log('PASS setup, challenge and single-use recovery');
await post('two-factor/verify-totp',{code:await createOTP(secret).totp()});
assert.equal(db.session.length,1);
await post('admin/set-role',{},404);
