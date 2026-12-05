'use strict';
const crypto = require('node:crypto');
const {Pool}=require('pg');
const PRODUCT='ai-video-december-2026';
const AMOUNT=500000; // ₦5,000 in kobo
const KEY=process.env.PAYSTACK_SECRET_KEY||'';
let pool;
function database(){if(!process.env.DATABASE_URL)throw Error('Payments not configured: database');return pool||(pool=new Pool({connectionString:process.env.DATABASE_URL,ssl:process.env.DATABASE_SSL==='disable'?false:{rejectUnauthorized:true},max:3}));}
function paystackKey(){if(!KEY)throw Error('Payments not configured: Paystack test key');if(KEY.startsWith('sk_live_') && process.env.PAYSTACK_ENABLE_LIVE!=='yes')throw Error('Live payments disabled');if(!/^sk_(test|live)_/.test(KEY))throw Error('Invalid Paystack secret key');return KEY;}
function sha(s){return crypto.createHash('sha256').update(s).digest('hex');}
function cookies(req){return Object.fromEntries((req.headers.cookie||'').split(';').map(x=>{let i=x.indexOf('=');return i<0?['','']:[x.slice(0,i).trim(),x.slice(i+1).trim()]}).filter(x=>x[0]));}
function session(req,res){let token=cookies(req).oyedot_buyer;if(!token||!/^[a-f0-9]{64}$/.test(token)){token=crypto.randomBytes(32).toString('hex');res.setHeader('Set-Cookie','oyedot_buyer='+token+'; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=2592000');}return sha(token);}
function existingSession(req){const s=cookies(req).oyedot_buyer;return s&&/^[a-f0-9]{64}$/.test(s)?sha(s):null;}
function headers(res){res.setHeader('Cache-Control','no-store');res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Content-Type','application/json; charset=utf-8');}
function send(res,status,obj){headers(res);return res.status(status).json(obj);}
function safeError(res,e){console.error('Payment request failed:',e.message);return send(res,503,{error:'Payment service unavailable. Please try again later.'});}
function sameOrigin(req){const origin=req.headers.origin;if(!origin)return true;try{const u=new URL(origin);return u.hostname===req.headers.host?.split(':')[0]&&u.protocol==='https:'}catch{return false}}
async function paystack(path,options={}){const r=await fetch('https://api.paystack.co'+path,{...options,headers:{Authorization:'Bearer '+paystackKey(),'Content-Type':'application/json',...(options.headers||{})},signal:AbortSignal.timeout(12000)});const v=await r.json();if(!r.ok||!v.status)throw Error('Paystack API request failed '+r.status);return v.data;}
async function verify(reference){return paystack('/transaction/verify/'+encodeURIComponent(reference));}
async function reconcile(reference){const d=await verify(reference);const client=await database().connect();try{await client.query('BEGIN');const q=await client.query('SELECT * FROM payment_orders WHERE reference=$1 FOR UPDATE',[reference]);if(!q.rows.length){await client.query('ROLLBACK');return {state:'unknown'}}const order=q.rows[0];const valid=d.reference===reference&&d.currency==='NGN'&&Number(d.amount)===Number(order.amount_kobo)&&String(d.customer?.email||'').toLowerCase()===order.email.toLowerCase();if(!valid){await client.query("UPDATE payment_orders SET status='mismatch',updated_at=NOW() WHERE reference=$1 AND status<>'paid'",[reference]);await client.query('COMMIT');return {state:'mismatch'}}if(d.status==='success'){await client.query("UPDATE payment_orders SET status='paid',verified_at=COALESCE(verified_at,NOW()),updated_at=NOW() WHERE reference=$1",[reference]);await client.query('INSERT INTO training_entitlements (reference,session_hash,product_code) VALUES ($1,$2,$3) ON CONFLICT (reference) DO NOTHING',[reference,order.session_hash,PRODUCT]);await client.query('COMMIT');return {state:'paid'}}if(order.status==='paid'){await client.query('COMMIT');return {state:'paid'}}const state=['failed','abandoned','reversed'].includes(d.status)?'failed':'pending';await client.query('UPDATE payment_orders SET status=$2,updated_at=NOW() WHERE reference=$1',[reference,state]);await client.query('COMMIT');return {state}}catch(e){try{await client.query('ROLLBACK')}catch{}throw e}finally{client.release()}}
module.exports={PRODUCT,AMOUNT,database,session,existingSession,send,safeError,sameOrigin,paystack,verify,reconcile,sha,paystackKey};
