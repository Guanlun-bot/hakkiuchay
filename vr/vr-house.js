---
# 線上書齋的 3D 程式。真正的程式碼分段放在 vr/_parts/，這個檔只負責依序把它們接起來（GitHub Pages 建置時由 Jekyll 組成一個檔）。
# 每段後面的 __step(…) 回報載入進度、讓畫面喘口氣（01-core.js 的 LOAD）；新增分段時照樣加一行。
# 要改程式請改 vr/_parts/ 裡對應的檔案；分段一覽與本機組檔方法見 vr/_parts/README.md。
---
{% include_relative _parts/01-core.js %}
{% include_relative _parts/01b-phone-memory.js %}
await __step('01-core');
{% include_relative _parts/02-compound-lights.js %}
await __step('02-compound-lights');
{% include_relative _parts/02a-bodhi-tree.js %}
await __step('02a-bodhi-tree');
{% include_relative _parts/02b-incense-smoke.js %}
await __step('02b-incense-smoke');
{% include_relative _parts/03-xuejiu-furniture.js %}
await __step('03-xuejiu-furniture');
{% include_relative _parts/03z-teaware.js %}
await __step('03z-teaware');
{% include_relative _parts/03y-quilt.js %}
await __step('03y-quilt');
{% include_relative _parts/04-zhiliao.js %}
await __step('04-zhiliao');
{% include_relative _parts/04a-rainforest-tank.js %}
await __step('04a-rainforest-tank');
{% include_relative _parts/04b-tea-brew.js %}
await __step('04b-tea-brew');
{% include_relative _parts/05-looks-plan.js %}
await __step('05-looks-plan');
{% include_relative _parts/06-gate-controls-ui.js %}
await __step('06-gate-controls-ui');
{% include_relative _parts/07-network-voice.js %}
await __step('07-network-voice');
{% include_relative _parts/07a-voice.js %}
await __step('07a-voice');
{% include_relative _parts/07b-motion.js %}
await __step('07b-motion');
{% include_relative _parts/07c-creatures.js %}
await __step('07c-creatures');
{% include_relative _parts/08-chat-map-gestures.js %}
await __step('08-chat-map-gestures');
{% include_relative _parts/09-vr-loop-perf.js %}
await __step('09-vr-loop-perf');
{% include_relative _parts/10-eaves-windows-beds.js %}
await __step('10-eaves-windows-beds');
{% include_relative _parts/11a-npc-hands.js %}
await __step('11a-npc-hands');
{% include_relative _parts/11c-npc-habits.js %}
await __step('11c-npc-habits');
{% include_relative _parts/11b-npc-body.js %}
await __step('11b-npc-body');
{% include_relative _parts/11d-npc-wardrobe.js %}
await __step('11d-npc-wardrobe');
{% include_relative _parts/11-npc.js %}
await __step('11-npc');
{% include_relative _parts/12-kitchen-dining.js %}
await __step('12-kitchen-dining');
{% include_relative _parts/12a-dishes.js %}
await __step('12a-dishes');
{% include_relative _parts/12b-dishes-menu.js %}
await __step('12b-dishes-menu');
{% include_relative _parts/12c-in-hand.js %}
await __step('12c-in-hand');
{% include_relative _parts/13-classroom.js %}
await __step('13-classroom');
{% include_relative _parts/13a-classroom-decor.js %}
await __step('13a-classroom-decor');
{% include_relative _parts/13y-youtube.js %}
await __step('13y-youtube');
{% include_relative _parts/14-cinema.js %}
await __step('14-cinema');
{% include_relative _parts/14a-laundry.js %}
await __step('14a-laundry');
{% include_relative _parts/14b-cinema-play.js %}
await __step('14b-cinema-play');
{% include_relative _parts/15-staff-pages.js %}
await __step('15-staff-pages');
{% include_relative _parts/15a-sleep.js %}
await __step('15a-sleep');
{% include_relative _parts/15b-npc-dress.js %}
await __step('15b-npc-dress');
{% include_relative _parts/15c-almanac.js %}
await __step('15c-almanac');
{% include_relative _parts/16-talk.js %}
await __step('16-talk');
{% include_relative _parts/16a-drama.js %}
await __step('16a-drama');
{% include_relative _parts/16b-drama-ui.js %}
await __step('16b-drama-ui');
{% include_relative _parts/16c-drama-daily.js %}
await __step('16c-drama-daily');
{% include_relative _parts/16d-drama-names.js %}
await __step('16d-drama-names');
{% include_relative _parts/16e-doctor.js %}
await __step('16e-doctor');
{% include_relative _parts/16f-drama-hearth.js %}
await __step('16f-drama-hearth');
{% include_relative _parts/16g-drama-hall.js %}
await __step('16g-drama-hall');
{% include_relative _parts/16h-drama-night.js %}
await __step('16h-drama-night');
{% include_relative _parts/16i-house-story.js %}
await __step('16i-house-story');
{% include_relative _parts/17-steward.js %}
await __step('17-steward');
{% include_relative _parts/17a-menu.js %}
await __step('17a-menu');
{% include_relative _parts/17b-news.js %}
await __step('17b-news');
{% include_relative _parts/17b-page-work.js %}
await __step('17b-page-work');
{% include_relative _parts/17c-house-group.js %}
await __step('17c-house-group');
{% include_relative _parts/18-snacks-gramophone.js %}
await __step('18-snacks-gramophone');
{% include_relative _parts/18a-guoting-hall.js %}
await __step('18a-guoting-hall');
{% include_relative _parts/18b-guoting-play.js %}
await __step('18b-guoting-play');
{% include_relative _parts/18c-guoting-poker.js %}
await __step('18c-guoting-poker');
{% include_relative _parts/18d-zhengting.js %}
await __step('18d-zhengting');
{% include_relative _parts/18e-house-lights.js %}
await __step('18e-house-lights');
{% include_relative _parts/18f-light-panel.js %}
await __step('18f-light-panel');
{% include_relative _parts/18g-chantang.js %}
await __step('18g-chantang');
{% include_relative _parts/18gk-koi.js %}
await __step('18gk-koi');
{% include_relative _parts/18h-viet-garden.js %}
await __step('18h-viet-garden');
{% include_relative _parts/18i-macaws.js %}
await __step('18i-macaws');
{% include_relative _parts/18j-rooms.js %}
await __step('18j-rooms');
{% include_relative _parts/18k-staff-rooms.js %}
await __step('18k-staff-rooms');
{% include_relative _parts/18l-nanting.js %}
await __step('18l-nanting');
{% include_relative _parts/18la-guoshui.js %}
await __step('18la-guoshui');
{% include_relative _parts/18m-music.js %}
await __step('18m-music');
{% include_relative _parts/18n-kitchen-pro.js %}
await __step('18n-kitchen-pro');
{% include_relative _parts/18na-dog.js %}
await __step('18na-dog');
{% include_relative _parts/18nb-doghouse.js %}
await __step('18nb-doghouse');
{% include_relative _parts/18n-cats.js %}
await __step('18n-cats');
{% include_relative _parts/18o-cooking.js %}
await __step('18o-cooking');
{% include_relative _parts/18p-yard.js %}
await __step('18p-yard');
{% include_relative _parts/18q-chores.js %}
await __step('18q-chores');
{% include_relative _parts/18qa-bar.js %}
await __step('18qa-bar');
{% include_relative _parts/18qc-herb-work.js %}
await __step('18qc-herb-work');
{% include_relative _parts/18r-rain.js %}
await __step('18r-rain');
{% include_relative _parts/18s-coop.js %}
await __step('18s-coop');
{% include_relative _parts/18t-fowl.js %}
await __step('18t-fowl');
{% include_relative _parts/18u-tea-company.js %}
await __step('18u-tea-company');
{% include_relative _parts/18v-tea-tray.js %}
await __step('18v-tea-tray');
{% include_relative _parts/18z-township.js %}
await __step('18z-township');
{% include_relative _parts/19-land.js %}
await __step('19-land');
{% include_relative _parts/19c-ways.js %}
{% include_relative _parts/19d-near.js %}
await __step('19d-near');
{% include_relative _parts/19e-town.js %}
await __step('19e-town');
{% include_relative _parts/19f-signs.js %}
{% include_relative _parts/19g0-cars.js %}
{% include_relative _parts/19g1-places.js %}
{% include_relative _parts/19g-street.js %}
{% include_relative _parts/19ga-clutter.js %}
{% include_relative _parts/19h-grass.js %}
{% include_relative _parts/19i-forest.js %}
await __step('19g-street');
{% include_relative _parts/19a-zhang-phone.js %}
await __step('19a-zhang-phone');
{% include_relative _parts/19b-smoking.js %}
await __step('19b-smoking');
{% include_relative _parts/19c-mac.js %}
await __step('19c-mac');
{% include_relative _parts/19y-batch.js %}
await __step('19y-batch');
{% include_relative _parts/20-blinds.js %}
await __step('20-blinds');
{% include_relative _parts/20a-solid.js %}
await __step('20a-solid');
{% include_relative _parts/20b-light-plan.js %}
await __step('20b-light-plan');
{% include_relative _parts/20c-occlude.js %}
await __step('20c-occlude');
{% include_relative _parts/20d-sharp.js %}
await __step('20d-sharp');
{% include_relative _parts/20e-house-plan.js %}
await __step('20e-house-plan');
{% include_relative _parts/21-tmap-fly.js %}
await __step('21-tmap-fly');
{% include_relative _parts/21a-household-sync.js %}
await __step('21a-household-sync');
{% include_relative _parts/21b-phone.js %}
await __step('21b-phone');
{% include_relative _parts/22-boot.js %}
