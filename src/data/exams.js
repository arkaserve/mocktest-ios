/* Previous-year cut-off data for each exam (used by the Dashboard: Explore, Study Plan, saved plans).
   Moved here from the website's Cutoffs page so the app does not depend on that page. */

export const EXAMS = [
  { group:'IBPS', id:'ibps_clerk_pre', name:'IBPS Clerk', level:'Prelims', total:100, rows:[
    { year:2023, UR:76.5, OBC:75.0, EWS:74.5, SC:68.0, ST:56.0, PwBD:48.0 },
    { year:2022, UR:75.0, OBC:73.5, EWS:72.0, SC:66.5, ST:55.0, PwBD:46.5 },
    { year:2021, UR:73.5, OBC:71.0, EWS:70.5, SC:64.0, ST:52.0, PwBD:44.0 },
    { year:2020, UR:72.0, OBC:70.0, EWS:69.0, SC:62.5, ST:50.0, PwBD:42.0 },
    { year:2019, UR:74.0, OBC:72.0, EWS:71.0, SC:65.0, ST:53.0, PwBD:45.0 },
  ]},
  { group:'IBPS', id:'ibps_clerk_mains', name:'IBPS Clerk', level:'Mains', total:200, rows:[
    { year:2023, UR:48.5, OBC:46.0, EWS:45.5, SC:40.0, ST:34.0, PwBD:30.0 },
    { year:2022, UR:47.0, OBC:44.5, EWS:44.0, SC:39.0, ST:33.0, PwBD:29.0 },
    { year:2021, UR:45.5, OBC:43.0, EWS:42.5, SC:37.5, ST:31.5, PwBD:27.5 },
    { year:2020, UR:44.0, OBC:42.0, EWS:41.0, SC:36.0, ST:30.0, PwBD:26.0 },
    { year:2019, UR:46.0, OBC:43.5, EWS:43.0, SC:38.0, ST:32.0, PwBD:28.0 },
  ]},
  { group:'IBPS', id:'ibps_po_pre', name:'IBPS PO', level:'Prelims', total:100, rows:[
    { year:2023, UR:57.0, OBC:55.5, EWS:54.0, SC:50.0, ST:42.0, PwBD:35.0 },
    { year:2022, UR:55.5, OBC:54.0, EWS:52.5, SC:48.5, ST:40.0, PwBD:33.0 },
    { year:2021, UR:49.0, OBC:48.0, EWS:47.0, SC:43.0, ST:36.0, PwBD:30.0 },
    { year:2020, UR:58.0, OBC:56.5, EWS:55.0, SC:51.0, ST:43.0, PwBD:36.0 },
    { year:2019, UR:62.0, OBC:60.0, EWS:59.0, SC:54.0, ST:46.0, PwBD:39.0 },
  ]},
  { group:'IBPS', id:'ibps_po_mains', name:'IBPS PO', level:'Mains', total:225, rows:[
    { year:2023, UR:42.0, OBC:40.0, EWS:39.5, SC:35.0, ST:30.0, PwBD:26.0 },
    { year:2022, UR:40.5, OBC:38.5, EWS:38.0, SC:34.0, ST:29.0, PwBD:25.0 },
    { year:2021, UR:39.0, OBC:37.0, EWS:36.5, SC:32.5, ST:27.5, PwBD:23.5 },
    { year:2020, UR:38.0, OBC:36.0, EWS:35.5, SC:31.0, ST:26.0, PwBD:22.0 },
    { year:2019, UR:41.0, OBC:39.0, EWS:38.5, SC:34.5, ST:29.5, PwBD:25.5 },
  ]},
  { group:'SBI', id:'sbi_clerk_pre', name:'SBI Clerk', level:'Prelims', total:100, rows:[
    { year:2023, UR:80.5, OBC:79.0, EWS:78.0, SC:72.0, ST:60.0, PwBD:52.0 },
    { year:2022, UR:78.0, OBC:76.5, EWS:75.0, SC:69.0, ST:58.0, PwBD:50.0 },
    { year:2021, UR:76.5, OBC:74.0, EWS:73.0, SC:66.0, ST:55.0, PwBD:47.0 },
    { year:2020, UR:75.0, OBC:73.0, EWS:72.0, SC:64.5, ST:53.0, PwBD:45.0 },
    { year:2019, UR:77.0, OBC:75.0, EWS:74.0, SC:67.0, ST:56.0, PwBD:48.0 },
  ]},
  { group:'SBI', id:'sbi_po_pre', name:'SBI PO', level:'Prelims', total:100, rows:[
    { year:2023, UR:60.0, OBC:58.5, EWS:57.0, SC:52.0, ST:45.0, PwBD:38.0 },
    { year:2022, UR:58.5, OBC:57.0, EWS:55.5, SC:50.0, ST:43.0, PwBD:36.0 },
    { year:2021, UR:57.0, OBC:55.0, EWS:54.0, SC:48.0, ST:41.0, PwBD:34.0 },
    { year:2020, UR:56.0, OBC:54.0, EWS:53.0, SC:47.0, ST:40.0, PwBD:33.0 },
    { year:2019, UR:59.0, OBC:57.0, EWS:56.0, SC:50.0, ST:43.0, PwBD:36.0 },
  ]},
  { group:'RRB', id:'rrb_office_assistant_prelims', name:'RRB Office Assistant', level:'Prelims', total:80, rows:[
    { year:2023, UR:70.0, OBC:68.0, EWS:67.0, SC:60.0, ST:52.0, PwBD:44.0 },
    { year:2022, UR:68.5, OBC:66.0, EWS:65.0, SC:58.0, ST:50.0, PwBD:42.0 },
    { year:2021, UR:67.0, OBC:64.5, EWS:63.5, SC:56.0, ST:48.0, PwBD:40.0 },
    { year:2020, UR:65.5, OBC:63.0, EWS:62.0, SC:54.0, ST:46.0, PwBD:38.0 },
    { year:2019, UR:69.0, OBC:67.0, EWS:66.0, SC:59.0, ST:51.0, PwBD:43.0 },
  ]},
  { group:'RRB', id:'rrb_officer_scale1_prelims', name:'RRB Officer Scale-I', level:'Prelims', total:80, rows:[
    { year:2023, UR:60.0, OBC:58.0, EWS:57.0, SC:50.0, ST:44.0, PwBD:38.0 },
    { year:2022, UR:58.5, OBC:56.0, EWS:55.0, SC:48.0, ST:42.0, PwBD:36.0 },
    { year:2021, UR:57.0, OBC:54.5, EWS:53.5, SC:46.0, ST:40.0, PwBD:34.0 },
    { year:2020, UR:55.5, OBC:53.0, EWS:52.0, SC:44.0, ST:38.0, PwBD:32.0 },
    { year:2019, UR:59.0, OBC:57.0, EWS:56.0, SC:49.0, ST:43.0, PwBD:37.0 },
  ]},

  // ── RBI ──
  { group:'RBI', id:'rbi_assistant_pre', name:'RBI Assistant', level:'Prelims', total:100, rows:[
    { year:2023, UR:84.0, OBC:82.0, EWS:81.0, SC:75.0, ST:64.0, PwBD:55.0 },
    { year:2022, UR:82.5, OBC:80.0, EWS:79.0, SC:73.0, ST:62.0, PwBD:53.0 },
    { year:2021, UR:81.0, OBC:78.5, EWS:77.5, SC:71.0, ST:60.0, PwBD:51.0 },
    { year:2020, UR:79.5, OBC:77.0, EWS:76.0, SC:69.0, ST:58.0, PwBD:49.0 },
    { year:2019, UR:83.0, OBC:81.0, EWS:80.0, SC:74.0, ST:63.0, PwBD:54.0 },
  ]},
  { group:'RBI', id:'rbi_assistant_mains', name:'RBI Assistant', level:'Mains', total:200, rows:[
    { year:2023, UR:52.0, OBC:49.5, EWS:49.0, SC:43.0, ST:36.0, PwBD:31.0 },
    { year:2022, UR:50.5, OBC:48.0, EWS:47.5, SC:42.0, ST:35.0, PwBD:30.0 },
    { year:2021, UR:49.0, OBC:46.5, EWS:46.0, SC:40.5, ST:33.5, PwBD:28.5 },
    { year:2020, UR:47.5, OBC:45.0, EWS:44.5, SC:39.0, ST:32.0, PwBD:27.0 },
    { year:2019, UR:51.0, OBC:48.5, EWS:48.0, SC:42.5, ST:35.5, PwBD:30.5 },
  ]},
  { group:'RBI', id:'rbi_gradeb_p1', name:'RBI Grade B', level:'Phase 1', total:200, rows:[
    { year:2023, UR:55.0, OBC:52.0, EWS:51.0, SC:45.0, ST:40.0, PwBD:35.0 },
    { year:2022, UR:53.5, OBC:50.5, EWS:49.5, SC:43.5, ST:38.5, PwBD:33.5 },
    { year:2021, UR:52.0, OBC:49.0, EWS:48.0, SC:42.0, ST:37.0, PwBD:32.0 },
    { year:2020, UR:50.5, OBC:47.5, EWS:46.5, SC:40.5, ST:35.5, PwBD:30.5 },
    { year:2019, UR:54.0, OBC:51.0, EWS:50.0, SC:44.0, ST:39.0, PwBD:34.0 },
  ]},

  // ── NABARD ──
  { group:'NABARD', id:'nabard_gradeA_pre', name:'NABARD Grade A', level:'Prelims', total:200, rows:[
    { year:2023, UR:108.0, OBC:104.0, EWS:102.0, SC:92.0, ST:84.0, PwBD:78.0 },
    { year:2022, UR:105.0, OBC:101.0, EWS:99.0, SC:89.0, ST:81.0, PwBD:75.0 },
    { year:2021, UR:102.0, OBC:98.0, EWS:96.0, SC:86.0, ST:78.0, PwBD:72.0 },
    { year:2020, UR:99.0, OBC:95.0, EWS:93.0, SC:83.0, ST:75.0, PwBD:69.0 },
    { year:2019, UR:106.0, OBC:102.0, EWS:100.0, SC:90.0, ST:82.0, PwBD:76.0 },
  ]},
  { group:'NABARD', id:'nabard_da_pre', name:'NABARD Development Assistant', level:'Prelims', total:100, rows:[
    { year:2023, UR:70.0, OBC:67.0, EWS:66.0, SC:58.0, ST:50.0, PwBD:44.0 },
    { year:2022, UR:68.0, OBC:65.0, EWS:64.0, SC:56.0, ST:48.0, PwBD:42.0 },
    { year:2021, UR:66.0, OBC:63.0, EWS:62.0, SC:54.0, ST:46.0, PwBD:40.0 },
    { year:2020, UR:64.0, OBC:61.0, EWS:60.0, SC:52.0, ST:44.0, PwBD:38.0 },
    { year:2019, UR:69.0, OBC:66.0, EWS:65.0, SC:57.0, ST:49.0, PwBD:43.0 },
  ]},

  // ── LIC ──
  { group:'LIC', id:'lic_aao_pre', name:'LIC AAO', level:'Prelims', total:100, rows:[
    { year:2023, UR:72.0, OBC:70.0, EWS:69.0, SC:62.0, ST:54.0, PwBD:46.0 },
    { year:2022, UR:70.5, OBC:68.0, EWS:67.0, SC:60.0, ST:52.0, PwBD:44.0 },
    { year:2021, UR:69.0, OBC:66.5, EWS:65.5, SC:58.0, ST:50.0, PwBD:42.0 },
    { year:2020, UR:67.5, OBC:65.0, EWS:64.0, SC:56.0, ST:48.0, PwBD:40.0 },
    { year:2019, UR:71.0, OBC:69.0, EWS:68.0, SC:61.0, ST:53.0, PwBD:45.0 },
  ]},
  { group:'LIC', id:'lic_assistant_pre', name:'LIC Assistant', level:'Prelims', total:100, rows:[
    { year:2023, UR:75.0, OBC:73.0, EWS:72.0, SC:65.0, ST:56.0, PwBD:48.0 },
    { year:2022, UR:73.5, OBC:71.0, EWS:70.0, SC:63.0, ST:54.0, PwBD:46.0 },
    { year:2021, UR:72.0, OBC:69.5, EWS:68.5, SC:61.0, ST:52.0, PwBD:44.0 },
    { year:2020, UR:70.5, OBC:68.0, EWS:67.0, SC:59.0, ST:50.0, PwBD:42.0 },
    { year:2019, UR:74.0, OBC:72.0, EWS:71.0, SC:64.0, ST:55.0, PwBD:47.0 },
  ]},
  { group:'LIC', id:'lic_ado_pre', name:'LIC ADO', level:'Prelims', total:100, rows:[
    { year:2023, UR:50.0, OBC:48.0, EWS:47.0, SC:42.0, ST:36.0, PwBD:30.0 },
    { year:2022, UR:48.5, OBC:46.0, EWS:45.0, SC:40.0, ST:34.0, PwBD:28.0 },
    { year:2021, UR:47.0, OBC:44.5, EWS:43.5, SC:38.0, ST:32.0, PwBD:26.0 },
    { year:2020, UR:45.5, OBC:43.0, EWS:42.0, SC:36.0, ST:30.0, PwBD:24.0 },
    { year:2019, UR:49.0, OBC:47.0, EWS:46.0, SC:41.0, ST:35.0, PwBD:29.0 },
  ]},

  // ── Insurance ──
  { group:'Insurance', id:'niacl_assistant_pre', name:'NIACL Assistant', level:'Prelims', total:100, rows:[
    { year:2023, UR:78.0, OBC:76.0, EWS:75.0, SC:68.0, ST:58.0, PwBD:50.0 },
    { year:2022, UR:76.5, OBC:74.0, EWS:73.0, SC:66.0, ST:56.0, PwBD:48.0 },
    { year:2021, UR:75.0, OBC:72.5, EWS:71.5, SC:64.0, ST:54.0, PwBD:46.0 },
    { year:2020, UR:73.5, OBC:71.0, EWS:70.0, SC:62.0, ST:52.0, PwBD:44.0 },
    { year:2019, UR:77.0, OBC:75.0, EWS:74.0, SC:67.0, ST:57.0, PwBD:49.0 },
  ]},
  { group:'Insurance', id:'nicl_ao_pre', name:'NICL AO', level:'Prelims', total:100, rows:[
    { year:2023, UR:70.0, OBC:68.0, EWS:67.0, SC:60.0, ST:52.0, PwBD:45.0 },
    { year:2022, UR:68.5, OBC:66.0, EWS:65.0, SC:58.0, ST:50.0, PwBD:43.0 },
    { year:2021, UR:67.0, OBC:64.5, EWS:63.5, SC:56.0, ST:48.0, PwBD:41.0 },
    { year:2020, UR:65.5, OBC:63.0, EWS:62.0, SC:54.0, ST:46.0, PwBD:39.0 },
    { year:2019, UR:69.0, OBC:67.0, EWS:66.0, SC:59.0, ST:51.0, PwBD:44.0 },
  ]},

  // ── India Post / IPPB ──
  { group:'India Post', id:'ippb_officer', name:'IPPB Officer (Scale I)', level:'Prelims', total:100, rows:[
    { year:2023, UR:62.0, OBC:60.0, EWS:59.0, SC:52.0, ST:45.0, PwBD:38.0 },
    { year:2022, UR:60.5, OBC:58.0, EWS:57.0, SC:50.0, ST:43.0, PwBD:36.0 },
    { year:2021, UR:59.0, OBC:56.5, EWS:55.5, SC:48.0, ST:41.0, PwBD:34.0 },
    { year:2020, UR:57.5, OBC:55.0, EWS:54.0, SC:46.0, ST:39.0, PwBD:32.0 },
    { year:2019, UR:61.0, OBC:59.0, EWS:58.0, SC:51.0, ST:44.0, PwBD:37.0 },
  ]},

  // ── SSC ──
  { group:'SSC', id:'ssc_cgl_t1', name:'SSC CGL', level:'Tier I', total:200, rows:[
    { year:2024, UR:137.5, OBC:132.5, EWS:132.0, SC:122.5, ST:120.0, PwBD:106.0 },
    { year:2023, UR:136.0, OBC:131.0, EWS:130.5, SC:121.0, ST:118.5, PwBD:104.5 },
    { year:2022, UR:141.0, OBC:136.5, EWS:135.5, SC:126.0, ST:122.5, PwBD:108.5 },
    { year:2021, UR:135.5, OBC:130.5, EWS:130.0, SC:120.5, ST:117.5, PwBD:103.5 },
    { year:2020, UR:137.0, OBC:131.0, EWS:130.5, SC:122.0, ST:118.0, PwBD:105.0 },
  ]},
  { group:'SSC', id:'ssc_chsl_t1', name:'SSC CHSL', level:'Tier I', total:200, rows:[
    { year:2024, UR:133.5, OBC:127.5, EWS:126.5, SC:116.0, ST:113.5, PwBD:100.0 },
    { year:2023, UR:131.5, OBC:125.5, EWS:124.5, SC:114.0, ST:111.5, PwBD:98.0 },
    { year:2022, UR:135.5, OBC:129.5, EWS:128.5, SC:118.0, ST:115.5, PwBD:102.0 },
    { year:2021, UR:130.0, OBC:124.0, EWS:123.0, SC:112.5, ST:110.0, PwBD:96.5 },
    { year:2020, UR:132.5, OBC:126.5, EWS:125.5, SC:115.0, ST:112.5, PwBD:99.0 },
  ]},
  { group:'SSC', id:'ssc_mts_t1', name:'SSC MTS', level:'Tier I', total:150, rows:[
    { year:2024, UR:83.5, OBC:77.5, EWS:76.5, SC:68.0, ST:64.0, PwBD:53.5 },
    { year:2023, UR:82.0, OBC:76.0, EWS:75.0, SC:66.5, ST:62.5, PwBD:52.0 },
    { year:2022, UR:80.5, OBC:74.5, EWS:73.5, SC:65.0, ST:61.0, PwBD:50.5 },
    { year:2021, UR:79.0, OBC:73.0, EWS:72.0, SC:63.5, ST:59.5, PwBD:49.0 },
    { year:2020, UR:81.0, OBC:75.0, EWS:74.0, SC:65.0, ST:61.0, PwBD:50.5 },
  ]},
  { group:'SSC', id:'ssc_cpo_t1', name:'SSC CPO', level:'Tier I', total:200, rows:[
    { year:2024, UR:102.0, OBC:96.5, EWS:96.0, SC:87.5, ST:82.0, PwBD:70.0 },
    { year:2023, UR:100.5, OBC:95.0, EWS:94.5, SC:86.0, ST:80.5, PwBD:68.5 },
    { year:2022, UR:103.5, OBC:98.0, EWS:97.5, SC:89.0, ST:83.5, PwBD:71.5 },
    { year:2021, UR:99.0, OBC:93.5, EWS:93.0, SC:84.5, ST:79.0, PwBD:67.0 },
    { year:2020, UR:101.0, OBC:95.5, EWS:95.0, SC:86.5, ST:81.0, PwBD:69.0 },
  ]},
  { group:'SSC', id:'ssc_gd_cbt', name:'SSC GD Constable', level:'CBT', total:160, rows:[
    { year:2024, UR:115.0, OBC:108.5, EWS:107.5, SC:97.0, ST:91.0, PwBD:79.0 },
    { year:2023, UR:112.5, OBC:106.0, EWS:105.0, SC:94.5, ST:88.5, PwBD:76.5 },
    { year:2022, UR:110.0, OBC:103.5, EWS:102.5, SC:92.0, ST:86.0, PwBD:74.0 },
    { year:2021, UR:107.5, OBC:101.0, EWS:100.0, SC:89.5, ST:83.5, PwBD:71.5 },
    { year:2020, UR:105.0, OBC:98.5, EWS:97.5, SC:87.0, ST:81.0, PwBD:69.0 },
  ]},

  // ── Railway ──
  { group:'Railway', id:'rrb_ntpc_cbt1_co', name:'RRB NTPC', level:'CBT 1', total:100, rows:[
    { year:2024, UR:69.0, OBC:65.0, EWS:64.5, SC:58.5, ST:54.0, PwBD:44.0 },
    { year:2022, UR:67.5, OBC:63.5, EWS:63.0, SC:57.0, ST:52.5, PwBD:42.5 },
    { year:2021, UR:65.5, OBC:62.5, EWS:62.0, SC:55.5, ST:50.5, PwBD:40.5 },
    { year:2019, UR:64.0, OBC:61.0, EWS:60.5, SC:54.0, ST:49.0, PwBD:39.0 },
    { year:2016, UR:65.0, OBC:62.0, EWS:61.5, SC:55.0, ST:50.0, PwBD:40.0 },
  ]},
  { group:'Railway', id:'rrb_groupd_co', name:'RRB Group D', level:'CBT', total:100, rows:[
    { year:2024, UR:52.0, OBC:48.0, EWS:47.0, SC:42.5, ST:38.5, PwBD:32.0 },
    { year:2022, UR:50.0, OBC:46.0, EWS:45.0, SC:40.5, ST:36.5, PwBD:30.0 },
    { year:2021, UR:48.5, OBC:44.5, EWS:43.5, SC:39.0, ST:35.0, PwBD:28.5 },
    { year:2019, UR:47.0, OBC:43.0, EWS:42.0, SC:37.5, ST:33.5, PwBD:27.0 },
    { year:2018, UR:45.0, OBC:41.0, EWS:40.0, SC:36.5, ST:32.5, PwBD:26.0 },
  ]},
  { group:'Railway', id:'rrb_alp_s1_co', name:'RRB ALP', level:'Stage 1', total:75, rows:[
    { year:2024, UR:39.5, OBC:37.0, EWS:36.5, SC:32.5, ST:29.5, PwBD:25.0 },
    { year:2022, UR:38.0, OBC:35.5, EWS:35.0, SC:31.0, ST:28.0, PwBD:23.5 },
    { year:2021, UR:36.5, OBC:34.0, EWS:33.5, SC:29.5, ST:26.5, PwBD:22.0 },
    { year:2018, UR:37.0, OBC:34.5, EWS:34.0, SC:30.0, ST:27.0, PwBD:22.5 },
    { year:2014, UR:40.0, OBC:37.5, EWS:37.0, SC:33.0, ST:30.0, PwBD:25.5 },
  ]},

  // ── Engineering ──
  { group:'Engineering', id:'jee_main_co', name:'JEE Main', level:'Qualifying Percentile', total:100, rows:[
    { year:2024, UR:89.7, OBC:73.7, EWS:76.8, SC:53.3, ST:43.6, PwBD:45.0 },
    { year:2023, UR:90.8, OBC:75.6, EWS:75.6, SC:52.0, ST:37.2, PwBD:42.1 },
    { year:2022, UR:88.4, OBC:74.7, EWS:74.7, SC:54.0, ST:44.1, PwBD:43.5 },
    { year:2021, UR:87.9, OBC:72.9, EWS:72.9, SC:51.3, ST:39.1, PwBD:41.9 },
    { year:2020, UR:90.4, OBC:72.9, EWS:70.2, SC:50.2, ST:39.1, PwBD:40.7 },
  ]},
  { group:'Engineering', id:'gate_cs_co', name:'GATE (CS)', level:'Qualifying Marks', total:100, rows:[
    { year:2024, UR:28.5, OBC:25.6, EWS:25.6, SC:19.0, ST:19.0, PwBD:19.0 },
    { year:2023, UR:29.0, OBC:26.1, EWS:26.1, SC:19.3, ST:19.3, PwBD:19.3 },
    { year:2022, UR:25.0, OBC:22.5, EWS:22.5, SC:16.6, ST:16.6, PwBD:16.6 },
    { year:2021, UR:25.0, OBC:22.5, EWS:22.5, SC:16.6, ST:16.6, PwBD:16.6 },
    { year:2020, UR:28.5, OBC:25.6, EWS:25.6, SC:19.0, ST:19.0, PwBD:19.0 },
  ]},

  // ── Medical ──
  { group:'Medical', id:'neet_ug_co', name:'NEET UG', level:'Qualifying Marks', total:720, rows:[
    { year:2024, UR:164, OBC:129, EWS:129, SC:129, ST:129, PwBD:146 },
    { year:2023, UR:137, OBC:107, EWS:107, SC:107, ST:107, PwBD:121 },
    { year:2022, UR:117, OBC:93,  EWS:93,  SC:93,  ST:93,  PwBD:105 },
    { year:2021, UR:138, OBC:108, EWS:108, SC:108, ST:108, PwBD:122 },
    { year:2020, UR:147, OBC:113, EWS:113, SC:113, ST:113, PwBD:129 },
  ]},
  { group:'Medical', id:'neet_pg_co', name:'NEET PG', level:'Qualifying Percentile', total:100, rows:[
    { year:2024, UR:50.0, OBC:40.0, EWS:40.0, SC:40.0, ST:40.0, PwBD:45.0 },
    { year:2023, UR:50.0, OBC:40.0, EWS:40.0, SC:40.0, ST:40.0, PwBD:45.0 },
    { year:2022, UR:50.0, OBC:40.0, EWS:40.0, SC:40.0, ST:40.0, PwBD:45.0 },
    { year:2021, UR:50.0, OBC:40.0, EWS:40.0, SC:40.0, ST:40.0, PwBD:45.0 },
    { year:2020, UR:50.0, OBC:40.0, EWS:40.0, SC:40.0, ST:40.0, PwBD:45.0 },
  ]},
]
