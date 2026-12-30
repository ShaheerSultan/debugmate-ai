import {createAnalysisMiddleware} from '../api.js';

export async function handleRequest(request,path){
  let body;
  if(request.method==='POST'){
    try{
      const text=await request.text();
      if(text.length>100000) return Response.json({error:'Trace is too long. Please shorten it and try again.'},{status:413});
      body=JSON.parse(text);
    }catch{return Response.json({error:'Invalid request.'},{status:400});}
  }
  return new Promise((resolve,reject)=>{
    let status=200,headers={};
    const response={
      writeHead(code,values){status=code;headers=values;},
      end(text){resolve(new Response(text??null,{status,headers}));}
    };
    Promise.resolve(createAnalysisMiddleware(process.env)({url:path,method:request.method,body},response,()=>{
      resolve(new Response(null,{status:405}));
    })).catch(reject);
  });
}
