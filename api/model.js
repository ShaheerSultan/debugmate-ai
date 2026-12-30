import {createAnalysisMiddleware} from '../api.js';

export default function handler(req,res){
  req.url='/api/model';
  return createAnalysisMiddleware(process.env)(req,res,()=>{
    res.statusCode=405;
    res.end();
  });
}
