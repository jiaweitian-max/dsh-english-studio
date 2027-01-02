import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const {z}=require('zod');
const {DEFAULTS,makeSettings,makeStudioController}=require('./studio.cjs');
const {isTurnSilenceMs}=require('./turn-timing.cjs');
export const inject=['credentials','storageDomain','tools','typert','typertGateway'];
export async function apply(ctx){
  const dictionary=require('./dictionary.cjs');
  const memory=await require('./memory.cjs').createMemory(ctx,dictionary);
  const prefs=await ctx.storageDomain.open({name:'english_studio_voice_preferences',version:1,tables:{},global:{schema:z.object({model:z.string(),region:z.enum(['cn','sg']),voice:z.string(),workspace:z.string(),webSearch:z.boolean().default(DEFAULTS.webSearch),silenceDurationMs:z.number().refine(isTurnSilenceMs).default(DEFAULTS.silenceDurationMs),explainProvider:z.string().max(200).default(DEFAULTS.explainProvider),explainModel:z.string().max(200).default(DEFAULTS.explainModel),explainReasoningEffort:z.string().max(80).default(DEFAULTS.explainReasoningEffort),provider:z.enum(['dashscope','tokenhub']).default('dashscope'),hyVad:z.enum(['server_duplex_vad','server_vad']).default(DEFAULTS.hyVad),hySpeculation:z.boolean().default(DEFAULTS.hySpeculation),hySearch:z.boolean().default(DEFAULTS.hySearch)}),initial:{...DEFAULTS}}});
  ctx.effect(()=>()=>prefs.close());
  const settings=makeSettings(ctx.credentials,prefs.global);
  await require('./bridge.cjs').setupBridge(ctx,makeStudioController({ctx,memory,settings,dictionary,createLive:require('./live.cjs').createLive}));
  require('./dshgo.cjs').setupDshGo(ctx,{memory,settings,dictionary});
}
