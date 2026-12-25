// Shared call selection. Keep the complete, rule-specific verdict on the scoreboard.
import {pool} from './rules.js';
export const packs={m:'沉稳男声',f:'清亮女声',off:'关闭'};
export const lines={"break":"请开球。","one":"请一号选手击球。","two":"请二号选手击球。","you":"请您击球。","cpu":"轮到电脑击球。","again":"好球，请继续。","foul":"犯规。","free":"犯规，自由球。","line":"犯规，线后自由球。","p4":"犯规，罚四分。","p5":"犯规，罚五分。","p6":"犯规，罚六分。","p7":"犯规，罚七分。","win1":"一号选手获胜。","win2":"二号选手获胜。","win":"恭喜您获胜。","lose":"电脑获胜。","tie":"平分，重摆黑球。","point1":"一分。","point2":"两分。","point3":"三分。","point4":"四分。","point5":"五分。","point6":"六分。","point7":"七分。","nice":"漂亮，进球了！","zone":"好球！走位很准。","miss":"再来一杆，试着微调角度。","scratch":"母球落袋，注意控制力度。","position":"球进了，再练练白球走位。","target":"先看准目标球。","clear":"漂亮，清台了！"};
export function callFor(g,event){
  const m=g.match,d=g.drill,r=g.report;
  if(m){
    if(m.winner!=null)return m.kind==='cpu'?(m.winner?'lose':'win'):(m.winner?'win2':'win1');
    if(!event)return 'break';
    if(m.tiebreak)return 'tie';
    if(event.foul){
      if(pool(g))return m.hand==='line'?'line':'free';
      return lines['p'+event.penalty]?'p'+event.penalty:'foul';
    }
    if(event.points){
      if(!pool(g)&&event.points<=7)return 'point'+event.points;
      return 'again';
    }
    return m.kind==='cpu'?(m.turn?'cpu':'you'):(m.turn?'two':'one');
  }
  if(!r)return null;
  if(r.pots.some(e=>e.i===0))return 'scratch';
  if(d){
    if(d.result?.success)return d.zone?'zone':d.order?'clear':'nice';
    if(!d.done)return 'nice';
    if(!r.first||r.first!==d.target)return 'target';
    if(d.result?.pot&&d.zone)return 'position';
    return 'miss';
  }
  if(g.potted===g.balls.length-1)return 'clear';
  if(r.pots.length)return 'nice';
  return !r.first?'target':null;
}
export const voicePath=(voice,key)=>'voices/'+voice+'/'+key+'.mp3';
