import {createAnalysisMiddleware} from '../api.js';

export default function handler(req,res){
  req.url='/api/analyze';
  return createAnalysisMiddleware(process.env)(req,res,()=>{
    res.statusCode=404;
    res.end();
  });
}
