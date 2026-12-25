import { run } from './runtime.js';
Page({
  onReady(){this.attachTable();},
  attachTable(){
    wx.createSelectorQuery().in(this).select('#table').fields({node:true,size:true}).exec(items=>{
      const rect=items[0];
      if(this.closed||!rect?.node||!rect.width||!rect.height)return;
      if(this.table)this.table.resize(rect);
      else this.table=run(wx,rect.node,null,rect);
    });
  },
  onResize(){this.attachTable();},
  onShow(){this.table?.show();},
  onHide(){this.table?.hide();},
  onUnload(){this.closed=true;this.table?.close();},
  start(e){this.table?.start(e);},
  move(e){this.table?.move(e);},
  end(e){this.table?.end(e);},
  cancel(){this.table?.cancel();}
});
