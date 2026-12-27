// From Al Jubail: DubaiRead.com (updated 22 Dec 2026, weekday times). 203: Sharjah24, 9 June 2026.
const JUBAIL = {
 "To Dubai": [
  ["E303","Union (Metro)","05:30 to 01:25","every 13 min","AED 12"],
  ["E307","Deira City Centre (Metro)","05:20 to 23:40","every 15 to 20 min","AED 12"],
  ["E306","Al Ghubaiba (Metro)","05:30 to 23:00","every 30 min","AED 12"],
  ["E308","Stadium (Metro)","04:36 to 23:15","every 30 to 35 min","AED 12"],
  ["113","Centrepoint Metro, Rashidiya","06:06 to 23:30","every 30 min","AED 15"],
  ["313","Dubai Airport Terminal 2","05:45 to 23:15","every 30 min","AED 20"],
  ["308","Ibn Battuta and Jebel Ali","05:45 to 23:45","every 30 min","AED 20"],
  ["309","Al Quoz and Mall of the Emirates","05:30 to 23:30","every 30 min","AED 20"]],
 "Other emirates and Oman": [
  ["112","Ajman, Al Musalla","05:45 to 01:00","every 15 to 20 min","AED 7"],
  ["114","Ajman City Centre and Hamriyah","05:10 to 23:10","every 30 min","AED 8"],
  ["115","Ras Al Khaimah","06:00 to 22:00","hourly","AED 30"],
  ["117","Abu Dhabi","03:45 to 23:30 (23:45 Fri to Sun)","30 a day (35 Fri to Sun)","AED 33"],
  ["118","Al Ain","04:00 to 22:00","13 a day","AED 33"],
  ["811","Al Ain via Maliha and Al Madam","04:45 to 20:00","11 a day","AED 33"],
  ["116","Al Dhaid, Fujairah and Khor Fakkan","06:00 to 22:30","17 a day","AED 20 to 30"],
  ["611","Fujairah and Kalba","05:30 to 21:45","12 a day","AED 30"],
  ["616","Kalba","06:30 to 18:30","5 a day","AED 30"],
  ["203","Sohar and Muscat, Oman","06:30 to 20:30","3 a day","about AED 95"]]
};
// Station positions from OpenStreetMap. [name, line, lat, lng, how to get there]
const METRO = [
 ["e&","Green",25.25473,55.40128,"E315 from Al Muwaileh terminal in Sharjah, every 30 min, AED 12."],
 ["Al Qusais","Green",25.26274,55.38727,"No direct Sharjah bus found. Take E315 to e&, then one stop on the Green Line."],
 ["Dubai Airport Free Zone","Green",25.26983,55.37515,"No direct Sharjah bus found. Join the Green Line at e& (E315) or Stadium (E308)."],
 ["Al Nahda","Green",25.27321,55.36948,"About 2.7 km from Sahara Centre, where Sharjah routes 1, 7, 8 and 9 end. No direct bus found, so take a taxi for the last part."],
 ["Stadium","Green",25.27791,55.36147,"E308 from Al Jubail, every 30 to 35 min, AED 12. Also about 2.4 km from Sahara Centre."],
 ["Abu Hail","Green",25.27542,55.34645,"E307A from Al Qasba, about every 30 min, AED 12."],
 ["Union","Red and Green",25.26618,55.31375,"E303 from Al Jubail, every 13 min until 01:25, AED 12."],
 ["Al Ghubaiba","Green",25.26504,55.28894,"E306 from Al Jubail, every 30 min, AED 12."],
 ["Deira City Centre","Red",25.25468,55.33026,"E307 from Al Jubail, every 15 to 20 min, AED 12."],
 ["Centrepoint","Red",25.23031,55.39112,"113 from Al Jubail or Rolla, every 30 min, AED 15."]
];
