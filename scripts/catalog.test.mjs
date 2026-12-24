import assert from 'node:assert/strict'
import {test} from 'node:test'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import crypto from 'node:crypto'
import sharp from 'sharp'
test('Catalog operations, access control and media',async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'wardeh-test-'))
 process.env.WARDEH_DATA_DIR=dir
 process.env.ADMIN_TOKEN=crypto.randomBytes(32).toString('hex')
 const {default:products}=await import('../pages/api/products.ts')
 const {default:media}=await import('../pages/api/media.ts')
 async function call(method,body={},authorized=true,query=null){
 let status=200,payload
 const res={setHeader(){},status(s){status=s;return this},json(value){payload=value},send(value){payload=value},end(){}}
 const req={method,body,query,headers:{authorization:authorized?'Bearer '+process.env.ADMIN_TOKEN:''}}
 await (query?media:products)(req,res)
 return {status,payload}
 }
 try{
 assert.equal((await call('PUT',{},false)).status,401)
 assert.equal((await call('PUT',{})).status,400)
 assert.equal((await call('POST',{login:true})).status,200)
 const product={id:'TEST-1',ar:'تجربة',en:'Demo',sector:2,material:'Cu',voltage:'',area:'',cores:'',image:''}
 const upload=(await sharp('public/images/noir.png').resize(120).png().toBuffer()).toString('base64')
 const saved=await call('PUT',{product,upload,create:true})
 assert.equal(saved.status,200)
 assert.equal((await call('PUT',{product,create:true})).status,409)
 const p=saved.payload.products[0]
 assert.equal(p.id,product.id)
 const img=await call('GET',{},false,{file:p.image.split('=')[1]})
 assert.equal((await sharp(img.payload).metadata()).format,'webp')
 await call('PUT',{product:{...p,ar:'جديد'}})
 assert.equal((await call('GET',{},false)).payload.products[0].ar,'جديد')
 assert.equal((await call('DELETE',{id:p.id},false)).status,401)
 assert.equal((await call('DELETE',{id:p.id})).payload.products.length,0)
 console.log('Temporary test data removed after test.')
 }finally{fs.rmSync(dir,{recursive:true,force:true})}
})
