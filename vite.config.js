import {defineConfig,loadEnv} from 'vite';
import {createAnalysisMiddleware} from './api.js';

export default defineConfig(({mode})=>{
  const env={...loadEnv(mode,process.cwd(),''),...process.env};
  return {build:{rolldownOptions:{onwarn(warning,defaultHandler){
    if(warning.code==='MODULE_LEVEL_DIRECTIVE' && warning.id?.includes('lucide-react')) return;
    defaultHandler(warning);
  }}},plugins:[{
    name:'debugmate-analysis',
    configureServer(server){server.middlewares.use(createAnalysisMiddleware(env));},
    configurePreviewServer(server){server.middlewares.use(createAnalysisMiddleware(env));}
  }]};
});
