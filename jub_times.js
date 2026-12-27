// Departures from Al Jubail Bus Station. Sharjah RTA intercity timetable as listed by DubaiRead.com, checked 22 December 2026 unless noted.
// sets: [label, days (0 = Monday), departures]
const JT=(()=>{ const L=s=>s.split(" "), all=[0,1,2,3,4,5,6], hourly=(a,b)=>Array.from({length:b-a+1},(_,i)=>String(a+i).padStart(2,"0")+":00");
return {
 "117":{trip:"About 2 h 45 min",sets:[
  ["Mon to Thu",[0,1,2,3],L("03:45 04:30 05:15 06:00 06:45 07:30 08:15 09:00 09:35 10:10 10:45 11:20 11:55 12:30 13:05 13:40 14:15 15:00 15:35 16:10 16:45 17:10 17:45 18:30 19:15 20:00 20:45 21:30 22:30 23:30")],
  ["Fri to Sun",[4,5,6],L("03:45 04:30 05:15 06:00 06:45 07:30 08:15 09:00 09:30 10:00 10:30 11:00 11:30 12:00 12:30 13:00 13:30 14:15 15:00 15:30 16:00 16:30 17:00 17:30 18:00 18:30 19:00 19:30 20:00 20:45 21:30 22:00 22:30 23:00 23:45")]]},
 "118":{trip:"2 h 15 min to 3 h",sets:[["Every day",all,L("04:00 05:30 07:00 08:30 10:00 11:30 13:00 14:30 16:00 17:30 19:00 21:00 22:00")]]},
 "811":{trip:"About 3 h",sets:[["Every day",all,L("04:45 06:15 07:45 09:15 10:45 12:15 13:45 15:15 16:45 18:15 20:00")]]},
 "116":{trip:"About 2 h to Fujairah, 2 h 50 min to Khor Fakkan",sets:[["Every day",all,[...hourly(6,21),"22:30"]]]},
 "611":{trip:"2 h 25 min to Fujairah, 2 h 55 min to Kalba",sets:[["Every day",all,L("05:30 07:30 08:30 10:30 11:30 13:30 14:30 16:30 17:30 19:30 20:30 21:45")]]},
 "616":{trip:"About 2 h 55 min",src:"Checked 14 November 2026.",sets:[["Every day",all,L("06:30 09:30 12:30 15:30 18:30")]]},
 "115":{trip:"About 2 h",sets:[["Weekdays",all,hourly(6,22)]],weekday:true},
 "203":{trip:"About 8 h to Muscat",src:"Announced by Sharjah RTA in June 2026. Fare from Gulf News.",sets:[["Every day",all,L("06:30 15:30 20:30")]]},
 "E303":{trip:"45 to 80 min"},"E307":{trip:"25 to 55 min"},"E306":{trip:"53 to 72 min"},"E308":{trip:"23 to 46 min"},"113":{trip:"About 1 h 30 min"},"313":{trip:"About 1 h 5 min"},"308":{trip:"1 h 20 min to Ibn Battuta"},"309":{trip:"About 1 h 40 min"},"112":{trip:"About 1 h"},"114":{trip:"About 48 min to Ajman City Centre"}
};})();
