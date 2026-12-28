// src/lib/aramexShipping.js
// Exact Aramex Morocco outbound export zone mapping & weight-based tariff calculator.
// Source tariffs: Aramex Zones & Aramex Tarif (MAD, converted to USD at MAD_PER_USD = 10).

export const MAD_PER_USD = 10;
export const STANDARD_UNIT_WEIGHT_KG = 0.5;
export const LARGE_UNIT_WEIGHT_KG = 1.0;

export const WEIGHT_BRACKETS = [
  0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5,
  6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20,
  21, 22, 23, 24, 25, 26, 27, 28, 29, 30,
  31, 32, 33, 34, 35, 36, 37, 38, 39, 40,
  41, 42, 43, 44, 45, 46, 47, 48, 49, 50,
];

export const ARAMEX_ZONES = [
  {
    id: 1,
    code: "ZONE 1",
    name: "Zone 1 — USA",
    region: "United States",
    transitDays: "3–5 business days",
    maxTableKg: 50,
    perKgMad: 66,
    rates: [
      250, 265, 295, 328, 362, 395, 428, 461, 488, 516,
      576, 636, 697, 757, 818, 878, 938, 999, 1059, 1119,
      1180, 1240, 1301, 1361, 1421, 1482, 1542, 1603, 1663, 1723,
      1784, 1844, 1905, 1965, 2025, 2086, 2230, 2240, 2267, 2327,
      2388, 2448, 2509, 2569, 2629, 2690, 2750, 2811, 2871, 2970,
      2992, 3052, 3113, 3173, 3300,
    ],
  },
  {
    id: 2,
    code: "ZONE 2",
    name: "Zone 2 — Canada",
    region: "Canada",
    transitDays: "4–6 business days",
    maxTableKg: 50,
    perKgMad: 84,
    rates: [
      269, 287, 321, 357, 397, 437, 473, 513, 553, 593,
      673, 753, 832, 912, 992, 1072, 1151, 1231, 1311, 1391,
      1470, 1550, 1630, 1710, 1789, 1869, 1949, 2029, 2108, 2188,
      2268, 2348, 2427, 2507, 2587, 2667, 2746, 2826, 2906, 2986,
      3065, 3145, 3225, 3305, 3384, 3464, 3544, 3624, 3703, 3783,
      3863, 3943, 4022, 4102, 4182,
    ],
  },
  {
    id: 3,
    code: "ZONE 3",
    name: "Zone 3 — United Kingdom",
    region: "United Kingdom",
    transitDays: "3–5 business days",
    maxTableKg: 50,
    perKgMad: 63,
    rates: [
      201, 251, 299, 346, 393, 441, 489, 536, 583, 545,
      590, 635, 682, 727, 774, 807, 842, 877, 911, 946,
      980, 1013, 1049, 1083, 1119, 1367, 1429, 1491, 1553, 1616,
      1678, 1740, 1801, 1864, 1926, 1989, 2050, 2113, 2174, 2237,
      2300, 2362, 2424, 2486, 2548, 2610, 2672, 2735, 2796, 2859,
      2922, 2984, 3074, 3109, 3172,
    ],
  },
  {
    id: 4,
    code: "ZONE 4",
    name: "Zone 4 — Australia",
    region: "Australia",
    transitDays: "5–8 business days",
    maxTableKg: 50,
    perKgMad: 125,
    rates: [
      210, 222, 284, 342, 401, 460, 521, 580, 638, 697,
      820, 943, 1066, 1190, 1313, 1436, 1559, 1683, 1806, 1929,
      2052, 2175, 2299, 2422, 2545, 2665, 2788, 2912, 3035, 3158,
      3281, 3404, 3528, 3651, 3774, 3897, 4020, 4144, 4267, 4390,
      4513, 4636, 4760, 4883, 5006, 5129, 5253, 5376, 5499, 5622,
      5745, 5869, 5992, 6115, 6238,
    ],
  },
  {
    id: 5,
    code: "ZONE 5",
    name: "Zone 5 — Europe 1",
    region: "Western & Central Europe",
    transitDays: "2–4 business days",
    maxTableKg: 30,
    perKgMad: 48,
    rates: [
      253, 268, 295, 310, 325, 340, 377, 392, 407, 422,
      466, 510, 554, 598, 642, 686, 730, 774, 819, 863,
      907, 951, 995, 1039, 1083, 1120, 1157, 1194, 1232, 1269,
      1306, 1343, 1380, 1417, 1454,
    ],
  },
  {
    id: 6,
    code: "ZONE 6",
    name: "Zone 6 — Europe 2",
    region: "Nordic, Balkan & Eastern Europe",
    transitDays: "3–6 business days",
    maxTableKg: 30,
    perKgMad: 53,
    rates: [
      321, 337, 395, 411, 426, 442, 542, 558, 573, 589,
      629, 668, 708, 748, 787, 827, 867, 907, 946, 986,
      1026, 1065, 1105, 1145, 1185, 1224, 1264, 1304, 1343, 1383,
      1423, 1463, 1502, 1542, 1582,
    ],
  },
  {
    id: 7,
    code: "ZONE 7",
    name: "Zone 7 — GCC + MENAT",
    region: "Middle East & Turkey",
    transitDays: "3–6 business days",
    maxTableKg: 50,
    perKgMad: 97,
    rates: [
      259, 276, 300, 340, 383, 423, 467, 507, 547, 590,
      684, 779, 873, 967, 1061, 1156, 1250, 1344, 1438, 1533,
      1627, 1721, 1815, 1910, 2004, 2098, 2192, 2287, 2381, 2475,
      2569, 2664, 2758, 2852, 2946, 3041, 3135, 3229, 3323, 3418,
      3512, 3606, 3700, 3795, 3889, 3983, 4077, 4172, 4266, 4360,
      4454, 4549, 4643, 4737, 4831,
    ],
  },
  {
    id: 8,
    code: "ZONE 8",
    name: "Zone 8 — Others (Rest of World)",
    region: "Americas, Africa, Non-EU Europe & Pacific",
    transitDays: "5–9 business days",
    maxTableKg: 50,
    perKgMad: 204,
    rates: [
      746, 1090, 1301, 1507, 1714, 1761, 1913, 2069, 2221, 2377,
      2551, 2725, 2899, 3073, 3247, 3421, 3595, 3769, 3943, 4117,
      4291, 4465, 4639, 4813, 4987, 5161, 5335, 5509, 5683, 5857,
      6031, 6205, 6379, 6553, 6727, 6901, 7075, 7249, 7423, 7597,
      7771, 7945, 8119, 8293, 8467, 8641, 8815, 8989, 9163, 9337,
      9511, 9685, 9859, 10033, 10207,
    ],
  },
  {
    id: 9,
    code: "ZONE 9",
    name: "Zone 9 — Far East & Tunisia",
    region: "Asia-Pacific & Tunisia",
    transitDays: "4–7 business days",
    maxTableKg: 50,
    perKgMad: 112,
    rates: [
      238, 289, 340, 387, 438, 485, 536, 586, 634, 684,
      793, 902, 1011, 1119, 1228, 1337, 1446, 1554, 1663, 1772,
      1881, 1989, 2098, 2207, 2316, 2424, 2533, 2642, 2751, 2859,
      2968, 3077, 3186, 3294, 3403, 3512, 3621, 3729, 3838, 3947,
      4056, 4164, 4273, 4382, 4491, 4599, 4708, 4817, 4926, 5034,
      5143, 5252, 5361, 5469, 5578,
    ],
  },
  {
    id: 10,
    code: "ZONE 10",
    name: "Zone 10 — Others 2",
    region: "Switzerland, South Korea & Libya",
    transitDays: "3–6 business days",
    maxTableKg: 50,
    perKgMad: 170,
    rates: [
      275, 354, 434, 514, 594, 673, 753, 833, 913, 992,
      1159, 1326, 1493, 1659, 1826, 1993, 2160, 2326, 2493, 2660,
      2827, 2993, 3160, 3327, 3494, 3660, 3827, 3994, 4161, 4327,
      4494, 4661, 4828, 4994, 5161, 5328, 5495, 5661, 5828, 5995,
      6162, 6328, 6495, 6662, 6829, 6995, 7162, 7329, 7496, 7662,
      7829, 7996, 8163, 8329, 8496,
    ],
  },
  {
    id: 11,
    code: "ZONE 11",
    name: "Zone 11 — Japan",
    region: "Japan",
    transitDays: "4–7 business days",
    maxTableKg: 50,
    perKgMad: 151,
    rates: [
      354, 431, 507, 579, 655, 731, 808, 880, 956, 1032,
      1177, 1322, 1467, 1612, 1757, 1902, 2047, 2192, 2337, 2482,
      2627, 2772, 2917, 3062, 3207, 3352, 3497, 3642, 3787, 3932,
      4077, 4222, 4367, 4512, 4657, 4802, 4947, 5092, 5237, 5382,
      5527, 5672, 5817, 5962, 6107, 6252, 6397, 6542, 6687, 6832,
      6977, 7122, 7267, 7412, 7557,
    ],
  },
];

// Complete Country-to-Zone table from Aramex Zones PDF (Pages 1–7)
export const ARAMEX_COUNTRIES = [
  // Zone 1
  { code: "US", name: "United States of America", zone: 1, aliases: ["USA", "United States", "U.S.A.", "U.S.", "America"] },
  // Zone 2
  { code: "CA", name: "Canada", zone: 2, aliases: [] },
  // Zone 3
  { code: "GB", name: "United Kingdom", zone: 3, aliases: ["UK", "U.K.", "Great Britain", "Britain"] },
  // Zone 4
  { code: "AU", name: "Australia", zone: 4, aliases: [] },
  // Zone 5 (Europe 1)
  { code: "FR", name: "France", zone: 5, aliases: [] },
  { code: "DE", name: "Germany", zone: 5, aliases: ["Deutschland"] },
  { code: "ES", name: "Spain", zone: 5, aliases: ["España"] },
  { code: "IT", name: "Italy", zone: 5, aliases: ["Italia"] },
  { code: "NL", name: "Netherlands", zone: 5, aliases: ["Holland", "The Netherlands"] },
  { code: "BE", name: "Belgium", zone: 5, aliases: ["Belgique"] },
  { code: "AT", name: "Austria", zone: 5, aliases: [] },
  { code: "IE", name: "Ireland", zone: 5, aliases: [] },
  { code: "LU", name: "Luxembourg", zone: 5, aliases: ["Luxemborg"] },
  { code: "PT", name: "Portugal", zone: 5, aliases: [] },
  { code: "PL", name: "Poland", zone: 5, aliases: [] },
  { code: "CZ", name: "Czech Republic", zone: 5, aliases: ["Czechia"] },
  { code: "HU", name: "Hungary", zone: 5, aliases: [] },
  { code: "SK", name: "Slovakia", zone: 5, aliases: [] },
  { code: "SI", name: "Slovenia", zone: 5, aliases: [] },
  { code: "HR", name: "Croatia", zone: 5, aliases: [] },
  { code: "LV", name: "Latvia", zone: 5, aliases: [] },
  { code: "LT", name: "Lithuania", zone: 5, aliases: [] },
  { code: "EE", name: "Estonia", zone: 5, aliases: [] },
  { code: "MT", name: "Malta", zone: 5, aliases: [] },
  // Zone 6 (Europe 2)
  { code: "CY", name: "Cyprus", zone: 6, aliases: [] },
  { code: "FI", name: "Finland", zone: 6, aliases: [] },
  { code: "GR", name: "Greece", zone: 6, aliases: [] },
  { code: "SE", name: "Sweden", zone: 6, aliases: [] },
  { code: "RO", name: "Romania", zone: 6, aliases: [] },
  { code: "DK", name: "Denmark", zone: 6, aliases: [] },
  { code: "BG", name: "Bulgaria", zone: 6, aliases: [] },
  // Zone 7 (GCC + MENAT)
  { code: "AE", name: "United Arab Emirates", zone: 7, aliases: ["UAE", "U.A.E.", "Dubai", "Abu Dhabi"] },
  { code: "SA", name: "Saudi Arabia", zone: 7, aliases: ["KSA", "Kingdom of Saudi Arabia"] },
  { code: "QA", name: "Qatar", zone: 7, aliases: [] },
  { code: "KW", name: "Kuwait", zone: 7, aliases: [] },
  { code: "BH", name: "Bahrain", zone: 7, aliases: [] },
  { code: "OM", name: "Oman", zone: 7, aliases: [] },
  { code: "EG", name: "Egypt", zone: 7, aliases: [] },
  { code: "JO", name: "Jordan", zone: 7, aliases: [] },
  { code: "LB", name: "Lebanon", zone: 7, aliases: [] },
  { code: "TR", name: "Turkey", zone: 7, aliases: ["Türkiye", "Turkiye"] },
  { code: "IQ", name: "Iraq", zone: 7, aliases: [] },
  { code: "IR", name: "Iran", zone: 7, aliases: [] },
  { code: "SY", name: "Syria", zone: 7, aliases: [] },
  // Zone 9 (Far East & Tunisia)
  { code: "CN", name: "China", zone: 9, aliases: [] },
  { code: "HK", name: "Hong Kong", zone: 9, aliases: [] },
  { code: "IN", name: "India", zone: 9, aliases: [] },
  { code: "ID", name: "Indonesia", zone: 9, aliases: [] },
  { code: "MY", name: "Malaysia", zone: 9, aliases: [] },
  { code: "SG", name: "Singapore", zone: 9, aliases: [] },
  { code: "TW", name: "Taiwan", zone: 9, aliases: [] },
  { code: "TH", name: "Thailand", zone: 9, aliases: [] },
  { code: "TN", name: "Tunisia", zone: 9, aliases: ["Tunisie"] },
  // Zone 10 (Others 2)
  { code: "CH", name: "Switzerland", zone: 10, aliases: ["Suisse"] },
  { code: "KR", name: "South Korea", zone: 10, aliases: ["Republic of Korea", "Korea South"] },
  { code: "LY", name: "Libya", zone: 10, aliases: [] },
  // Zone 11 (Japan)
  { code: "JP", name: "Japan", zone: 11, aliases: [] },
  // Zone 8 (Others — complete list from PDF Pages 2–7)
  { code: "AF", name: "Afghanistan", zone: 8, aliases: [] },
  { code: "AL", name: "Albania", zone: 8, aliases: [] },
  { code: "DZ", name: "Algeria", zone: 8, aliases: [] },
  { code: "AS", name: "American Samoa", zone: 8, aliases: [] },
  { code: "AD", name: "Andorra", zone: 8, aliases: [] },
  { code: "AO", name: "Angola", zone: 8, aliases: [] },
  { code: "AI", name: "Anguilla", zone: 8, aliases: [] },
  { code: "AG", name: "Antigua and Barbuda", zone: 8, aliases: ["ANTIGUA & BARBUDA", "Barbuda"] },
  { code: "AR", name: "Argentina", zone: 8, aliases: [] },
  { code: "AM", name: "Armenia", zone: 8, aliases: [] },
  { code: "AW", name: "Aruba", zone: 8, aliases: [] },
  { code: "AZ", name: "Azerbaijan", zone: 8, aliases: [] },
  { code: "BS", name: "Bahamas", zone: 8, aliases: [] },
  { code: "BD", name: "Bangladesh", zone: 8, aliases: [] },
  { code: "BB", name: "Barbados", zone: 8, aliases: [] },
  { code: "BY", name: "Belarus", zone: 8, aliases: [] },
  { code: "BZ", name: "Belize", zone: 8, aliases: [] },
  { code: "BJ", name: "Benin", zone: 8, aliases: [] },
  { code: "BM", name: "Bermuda", zone: 8, aliases: [] },
  { code: "BT", name: "Bhutan", zone: 8, aliases: [] },
  { code: "BO", name: "Bolivia", zone: 8, aliases: [] },
  { code: "BQ", name: "Bonaire, St. Eustatius, Saba", zone: 8, aliases: ["Bonaire,St. Eustatius,Saba"] },
  { code: "BA", name: "Bosnia and Herzegovina", zone: 8, aliases: ["BOSNIA & HERZEGOVINA"] },
  { code: "BW", name: "Botswana", zone: 8, aliases: [] },
  { code: "BR", name: "Brazil", zone: 8, aliases: [] },
  { code: "VG", name: "British Virgin Islands", zone: 8, aliases: ["VIRGIN ISLANDS, BRITISH", "Tortola (British Virgin Islands)", "Virgin Gorda (British Virgin Islands)"] },
  { code: "BN", name: "Brunei", zone: 8, aliases: [] },
  { code: "BF", name: "Burkina Faso", zone: 8, aliases: [] },
  { code: "BI", name: "Burundi", zone: 8, aliases: [] },
  { code: "KH", name: "Cambodia", zone: 8, aliases: [] },
  { code: "CM", name: "Cameroon", zone: 8, aliases: [] },
  { code: "CV", name: "Cape Verde", zone: 8, aliases: [] },
  { code: "KY", name: "Cayman Islands", zone: 8, aliases: ["CAYMAN IS"] },
  { code: "CF", name: "Central African Republic", zone: 8, aliases: ["CENTRAL AFRICAN REP"] },
  { code: "TD", name: "Chad", zone: 8, aliases: [] },
  { code: "CL", name: "Chile", zone: 8, aliases: [] },
  { code: "CX", name: "Christmas Island", zone: 8, aliases: ["CHRISTMAS IS"] },
  { code: "CC", name: "Cocos (Keeling) Islands", zone: 8, aliases: ["COCOS KEELING IS"] },
  { code: "CO", name: "Colombia", zone: 8, aliases: [] },
  { code: "KM", name: "Comoros", zone: 8, aliases: [] },
  { code: "CG", name: "Congo (Brazzaville)", zone: 8, aliases: ["Congo"] },
  { code: "CD", name: "Congo, Democratic Republic of", zone: 8, aliases: ["DEM REP OF THE CONGO"] },
  { code: "CK", name: "Cook Islands", zone: 8, aliases: ["COOK IS"] },
  { code: "CR", name: "Costa Rica", zone: 8, aliases: [] },
  { code: "CI", name: "Côte d'Ivoire", zone: 8, aliases: ["Ivory Coast", "Cote d'Ivoire", "Côte d’Ivoire"] },
  { code: "CU", name: "Cuba", zone: 8, aliases: [] },
  { code: "CW", name: "Curacao", zone: 8, aliases: ["Curaçao"] },
  { code: "DJ", name: "Djibouti", zone: 8, aliases: [] },
  { code: "DM", name: "Dominica", zone: 8, aliases: [] },
  { code: "DO", name: "Dominican Republic", zone: 8, aliases: [] },
  { code: "TL", name: "East Timor (Timor Leste)", zone: 8, aliases: ["East Timor", "Timor Leste"] },
  { code: "EC", name: "Ecuador", zone: 8, aliases: [] },
  { code: "SV", name: "El Salvador", zone: 8, aliases: [] },
  { code: "GQ", name: "Equatorial Guinea", zone: 8, aliases: [] },
  { code: "ER", name: "Eritrea", zone: 8, aliases: [] },
  { code: "ET", name: "Ethiopia", zone: 8, aliases: [] },
  { code: "FO", name: "Faeroe Islands (Denmark)", zone: 8, aliases: ["FAROE IS", "Faroe Islands"] },
  { code: "FK", name: "Falkland Islands", zone: 8, aliases: ["FALKLAND IS"] },
  { code: "FJ", name: "Fiji", zone: 8, aliases: [] },
  { code: "GF", name: "French Guiana", zone: 8, aliases: [] },
  { code: "PF", name: "French Polynesia", zone: 8, aliases: ["Tahiti (French Polynesia)"] },
  { code: "GA", name: "Gabon", zone: 8, aliases: [] },
  { code: "GM", name: "Gambia", zone: 8, aliases: [] },
  { code: "GE", name: "Georgia", zone: 8, aliases: [] },
  { code: "GH", name: "Ghana", zone: 8, aliases: [] },
  { code: "GI", name: "Gibraltar", zone: 8, aliases: [] },
  { code: "GL", name: "Greenland", zone: 8, aliases: [] },
  { code: "GD", name: "Grenada", zone: 8, aliases: [] },
  { code: "GP", name: "Guadeloupe", zone: 8, aliases: [] },
  { code: "GU", name: "Guam", zone: 8, aliases: [] },
  { code: "GT", name: "Guatemala", zone: 8, aliases: [] },
  { code: "GG", name: "Guernsey", zone: 8, aliases: ["Channel Islands", "CHANNEL ISLANDS"] },
  { code: "GN", name: "Guinea", zone: 8, aliases: [] },
  { code: "GW", name: "Guinea-Bissau", zone: 8, aliases: ["GUINEA BISSAU"] },
  { code: "GY", name: "Guyana", zone: 8, aliases: [] },
  { code: "HT", name: "Haiti", zone: 8, aliases: [] },
  { code: "HN", name: "Honduras", zone: 8, aliases: [] },
  { code: "IS", name: "Iceland", zone: 8, aliases: [] },
  { code: "IM", name: "Isle of Man", zone: 8, aliases: [] },
  { code: "JM", name: "Jamaica", zone: 8, aliases: [] },
  { code: "JP-OKA", name: "Japan (Okinawa)", zone: 8, aliases: ["JAPAN (Okinawa)", "Okinawa"] },
  { code: "JE", name: "Jersey", zone: 8, aliases: [] },
  { code: "KZ", name: "Kazakhstan", zone: 8, aliases: [] },
  { code: "KE", name: "Kenya", zone: 8, aliases: [] },
  { code: "KI", name: "Kiribati", zone: 8, aliases: [] },
  { code: "KP", name: "Korea North", zone: 8, aliases: ["KOREA NORTH"] },
  { code: "XK", name: "Kosovo", zone: 8, aliases: ["REPUBLIC OF KOSOVO"] },
  { code: "KG", name: "Kyrgyzstan", zone: 8, aliases: [] },
  { code: "LA", name: "Laos", zone: 8, aliases: [] },
  { code: "LS", name: "Lesotho", zone: 8, aliases: [] },
  { code: "LR", name: "Liberia", zone: 8, aliases: [] },
  { code: "MO", name: "Macau", zone: 8, aliases: [] },
  { code: "MK", name: "Macedonia (FYROM)", zone: 8, aliases: ["North Macedonia"] },
  { code: "MG", name: "Madagascar", zone: 8, aliases: [] },
  { code: "MW", name: "Malawi", zone: 8, aliases: [] },
  { code: "MV", name: "Maldives", zone: 8, aliases: [] },
  { code: "ML", name: "Mali", zone: 8, aliases: [] },
  { code: "MH", name: "Marshall Islands", zone: 8, aliases: ["MARSHALL IS"] },
  { code: "MQ", name: "Martinique", zone: 8, aliases: [] },
  { code: "MR", name: "Mauritania", zone: 8, aliases: [] },
  { code: "MU", name: "Mauritius", zone: 8, aliases: [] },
  { code: "YT", name: "Mayotte", zone: 8, aliases: [] },
  { code: "MX", name: "Mexico", zone: 8, aliases: [] },
  { code: "FM", name: "Micronesia (Federated States of)", zone: 8, aliases: ["Kosrae (Micronesia, Federated States of)", "Ponape (Micronesia, Federated States of)", "Truk (Micronesia, Federated States of)", "Yap (Micronesia, Federated States of)"] },
  { code: "MD", name: "Moldova, Republic of", zone: 8, aliases: ["Moldova"] },
  { code: "MN", name: "Mongolia", zone: 8, aliases: [] },
  { code: "ME", name: "Montenegro", zone: 8, aliases: [] },
  { code: "MS", name: "Montserrat", zone: 8, aliases: [] },
  { code: "MZ", name: "Mozambique", zone: 8, aliases: [] },
  { code: "MM", name: "Myanmar", zone: 8, aliases: [] },
  { code: "NA", name: "Namibia", zone: 8, aliases: [] },
  { code: "NR", name: "Nauru", zone: 8, aliases: [] },
  { code: "NP", name: "Nepal", zone: 8, aliases: [] },
  { code: "AN", name: "Netherlands Antilles", zone: 8, aliases: [] },
  { code: "NC", name: "New Caledonia", zone: 8, aliases: [] },
  { code: "NZ", name: "New Zealand", zone: 8, aliases: ["New zealand"] },
  { code: "NI", name: "Nicaragua", zone: 8, aliases: [] },
  { code: "NE", name: "Niger", zone: 8, aliases: [] },
  { code: "NG", name: "Nigeria", zone: 8, aliases: [] },
  { code: "NF", name: "Norfolk Island (Australia)", zone: 8, aliases: ["NORFOLK IS"] },
  { code: "MP", name: "Northern Mariana Islands", zone: 8, aliases: ["NORTHERN MARIANA IS", "Rota (Northern Mariana Islands)", "Saipan (Northern Mariana Islands)", "Tinian (Northern Mariana Islands)"] },
  { code: "NO", name: "Norway", zone: 8, aliases: [] },
  { code: "PK", name: "Pakistan", zone: 8, aliases: [] },
  { code: "PW", name: "Palau", zone: 8, aliases: [] },
  { code: "PA", name: "Panama", zone: 8, aliases: [] },
  { code: "PG", name: "Papua New Guinea", zone: 8, aliases: [] },
  { code: "PY", name: "Paraguay", zone: 8, aliases: [] },
  { code: "PE", name: "Peru", zone: 8, aliases: [] },
  { code: "PH", name: "Philippines", zone: 8, aliases: [] },
  { code: "PN", name: "Pitcairn Islands", zone: 8, aliases: ["PITCAIRN IS"] },
  { code: "PR", name: "Puerto Rico", zone: 8, aliases: [] },
  { code: "RE", name: "Réunion", zone: 8, aliases: ["Reunion"] },
  { code: "RU", name: "Russia", zone: 8, aliases: [] },
  { code: "RW", name: "Rwanda", zone: 8, aliases: [] },
  { code: "BL", name: "St. Barthelemy", zone: 8, aliases: [] },
  { code: "KN", name: "Saint Kitts and Nevis", zone: 8, aliases: ["ST KITTS & NEVIS", "Nevis (Saint Kitts and Nevis)", "Saint Christopher (Saint Kitts and Nevis)"] },
  { code: "LC", name: "Saint Lucia", zone: 8, aliases: ["ST LUCIA"] },
  { code: "MF", name: "St Maarten, St Martin", zone: 8, aliases: ["St Maarten,St Martin"] },
  { code: "PM", name: "St Pierre & Miquelon", zone: 8, aliases: ["ST PIERRE & MIQUELON"] },
  { code: "VC", name: "Saint Vincent and the Grenadines", zone: 8, aliases: ["ST VINCENT & GRENADINE", "Union Island (Saint Vincent and the Grenadines)"] },
  { code: "WS", name: "Samoa", zone: 8, aliases: [] },
  { code: "SM", name: "San Marino", zone: 8, aliases: [] },
  { code: "ST", name: "Sao Tome and Principe", zone: 8, aliases: ["SAO TOME & PRINCIPE"] },
  { code: "SN", name: "Senegal", zone: 8, aliases: ["SENEGAL (Beyond)"] },
  { code: "RS", name: "Serbia", zone: 8, aliases: ["REPUBLIC OF SERBIA"] },
  { code: "SC", name: "Seychelles", zone: 8, aliases: [] },
  { code: "SL", name: "Sierra Leone", zone: 8, aliases: [] },
  { code: "SB", name: "Solomon Islands", zone: 8, aliases: ["SOLOMON IS"] },
  { code: "ZA", name: "South Africa", zone: 8, aliases: [] },
  { code: "SS", name: "South Sudan", zone: 8, aliases: ["SOUTH SUDAN"] },
  { code: "LK", name: "Sri Lanka", zone: 8, aliases: [] },
  { code: "SR", name: "Suriname", zone: 8, aliases: [] },
  { code: "SZ", name: "Swaziland (Eswatini)", zone: 8, aliases: ["Swaziland", "Eswatini"] },
  { code: "TJ", name: "Tajikistan", zone: 8, aliases: [] },
  { code: "TZ", name: "Tanzania, United Republic of", zone: 8, aliases: ["Tanzania"] },
  { code: "TG", name: "Togo", zone: 8, aliases: [] },
  { code: "TO", name: "Tonga", zone: 8, aliases: [] },
  { code: "TT", name: "Trinidad and Tobago", zone: 8, aliases: ["TRINIDAD & TOBAGO"] },
  { code: "TC", name: "Turks and Caicos Islands", zone: 8, aliases: ["TURKS & CAICOS IS"] },
  { code: "TM", name: "Turkmenistan", zone: 8, aliases: [] },
  { code: "TV", name: "Tuvalu", zone: 8, aliases: [] },
  { code: "UG", name: "Uganda", zone: 8, aliases: [] },
  { code: "UA", name: "Ukraine", zone: 8, aliases: [] },
  { code: "VI", name: "U.S. Virgin Islands", zone: 8, aliases: ["VIRGIN ISLANDS, U.S."] },
  { code: "UY", name: "Uruguay", zone: 8, aliases: [] },
  { code: "UZ", name: "Uzbekistan", zone: 8, aliases: [] },
  { code: "VU", name: "Vanuatu", zone: 8, aliases: [] },
  { code: "VA", name: "Vatican City", zone: 8, aliases: ["VATICAN CITY"] },
  { code: "VE", name: "Venezuela", zone: 8, aliases: [] },
  { code: "VN", name: "Vietnam", zone: 8, aliases: [] },
  { code: "WF", name: "Wallis and Futuna Islands", zone: 8, aliases: ["WALLIS & FUTUNA IS"] },
  { code: "YE", name: "Republic of Yemen", zone: 8, aliases: ["YEMEN", "Yemen"] },
  { code: "ZM", name: "Zambia", zone: 8, aliases: [] },
  { code: "ZW", name: "Zimbabwe", zone: 8, aliases: [] },
];

// Additional exact PDF Zone-8 regional UK-subterritory labels kept for text-matching
const EXTRA_NAME_TO_ZONE = {
  "england / pfw": { code: "GB-ENG", name: "England / PFW", zone: 8 },
  "scotland": { code: "GB-SCT", name: "Scotland", zone: 8 },
  "wales": { code: "GB-WLS", name: "Wales", zone: 8 },
  "slovak republic (slovakia)": { code: "SK", name: "Slovakia", zone: 5 },
};

function normalizeLookupText(val) {
  return String(val || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[’']/g, "'")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

const CODE_TO_COUNTRY = new Map();
const TEXT_TO_COUNTRY = new Map();

for (const entry of ARAMEX_COUNTRIES) {
  CODE_TO_COUNTRY.set(entry.code.toUpperCase(), entry);
  TEXT_TO_COUNTRY.set(normalizeLookupText(entry.name), entry);
  for (const alias of entry.aliases || []) {
    TEXT_TO_COUNTRY.set(normalizeLookupText(alias), entry);
  }
}

for (const [k, v] of Object.entries(EXTRA_NAME_TO_ZONE)) {
  TEXT_TO_COUNTRY.set(k, v);
}

export function getZoneById(zoneId) {
  const num = Number(zoneId);
  return ARAMEX_ZONES.find((z) => z.id === num) || ARAMEX_ZONES[7]; // Fallback Zone 8
}

export function resolveCountryZone(countryInput, addressFallback = "") {
  const tryMatch = (raw) => {
    const str = String(raw || "").trim();
    if (!str) return null;
    const upper = str.toUpperCase();
    if (CODE_TO_COUNTRY.has(upper)) {
      const c = CODE_TO_COUNTRY.get(upper);
      return { found: true, ...c, zoneMeta: getZoneById(c.zone) };
    }
    const norm = normalizeLookupText(str);
    if (TEXT_TO_COUNTRY.has(norm)) {
      const c = TEXT_TO_COUNTRY.get(norm);
      return { found: true, ...c, zoneMeta: getZoneById(c.zone) };
    }
    return null;
  };

  const direct = tryMatch(countryInput);
  if (direct) return direct;

  // Try matching last/comma segments from a full shipping address
  const addr = String(addressFallback || countryInput || "").trim();
  if (addr) {
    const segments = addr
      .split(/[,;\n]+/)
      .map((s) => s.trim())
      .filter(Boolean)
      .reverse();
    for (const seg of segments) {
      const hit = tryMatch(seg);
      if (hit) return hit;
    }
    const normAddr = ` ${normalizeLookupText(addr)} `;
    for (const [key, entry] of TEXT_TO_COUNTRY.entries()) {
      if (key.length >= 4 && normAddr.includes(` ${key} `)) {
        return { found: true, ...entry, zoneMeta: getZoneById(entry.zone) };
      }
    }
  }

  const fallbackZone = getZoneById(1);
  return {
    found: false,
    code: "US",
    name: "United States of America",
    zone: 1,
    zoneMeta: fallbackZone,
  };
}

export function extractSizeLabel(sizeInput) {
  if (!sizeInput) return "";
  if (typeof sizeInput === "object") {
    return String(sizeInput.label || sizeInput.abbr || sizeInput.name || "").trim();
  }
  return String(sizeInput).trim();
}

export function isLargeOrXlSize(sizeInput) {
  const label = extractSizeLabel(sizeInput).toLowerCase();
  if (!label) return false;
  const tokens = label.split(/[\s,/()_-]+/).filter(Boolean);
  return tokens.some((tok) =>
    ["l", "large", "xl", "xxl", "2xl", "3xl", "xxxl", "xlarge", "extralarge"].includes(tok)
  );
}

export function getItemUnitWeightKg(item) {
  const sizeVal = item?.selectedSize ?? item?.size ?? "";
  return isLargeOrXlSize(sizeVal) ? LARGE_UNIT_WEIGHT_KG : STANDARD_UNIT_WEIGHT_KG;
}

export function calculateOrderWeightKg(items = []) {
  const list = Array.isArray(items) ? items : [];
  let totalWeightKg = 0;
  let totalQty = 0;
  let standardQty = 0;
  let largeXlQty = 0;

  for (const item of list) {
    const qty = Math.max(1, parseInt(item?.qty, 10) || 1);
    const unitWeight = getItemUnitWeightKg(item);
    totalWeightKg += unitWeight * qty;
    totalQty += qty;
    if (unitWeight >= LARGE_UNIT_WEIGHT_KG) {
      largeXlQty += qty;
    } else {
      standardQty += qty;
    }
  }

  return {
    weightKg: Math.round(totalWeightKg * 100) / 100,
    totalQty,
    standardQty,
    largeXlQty,
  };
}

export function lookupAramexTariffMad(zoneId, rawWeightKg) {
  const zone = getZoneById(zoneId);
  const weightKg = Math.max(0.5, Number(rawWeightKg) || 0.5);

  let billedWeightKg;
  let usedPerKgRate = false;
  let madAmount;

  if (weightKg <= 5) {
    billedWeightKg = Math.max(0.5, Math.ceil(weightKg * 2 - 1e-9) / 2);
    const idx = WEIGHT_BRACKETS.indexOf(billedWeightKg);
    madAmount = zone.rates[idx !== -1 ? idx : 0];
  } else if (weightKg <= zone.maxTableKg) {
    billedWeightKg = Math.ceil(weightKg - 1e-9);
    const idx = WEIGHT_BRACKETS.indexOf(billedWeightKg);
    madAmount = zone.rates[idx !== -1 ? idx : zone.rates.length - 1];
  } else {
    billedWeightKg = Math.ceil(weightKg - 1e-9);
    usedPerKgRate = true;
    const maxRowMad = zone.rates[zone.rates.length - 1];
    const extraKg = billedWeightKg - zone.maxTableKg;
    madAmount = maxRowMad + extraKg * zone.perKgMad;
  }

  return {
    zoneId: zone.id,
    billedWeightKg,
    madAmount,
    usedPerKgRate,
    perKgMad: zone.perKgMad,
    maxTableKg: zone.maxTableKg,
  };
}

export function calculateAramexShipping({
  items = [],
  country = "",
  shippingAddress = "",
  madPerUsd = MAD_PER_USD,
} = {}) {
  const weightSummary = calculateOrderWeightKg(items);
  const countryInfo = resolveCountryZone(country, shippingAddress);
  const tariff = lookupAramexTariffMad(countryInfo.zone, weightSummary.weightKg);
  const rate = Number(madPerUsd) > 0 ? Number(madPerUsd) : MAD_PER_USD;
  const shippingUsd = Math.round((tariff.madAmount / rate) * 100) / 100;

  return {
    ...weightSummary,
    countryCode: countryInfo.code,
    countryName: countryInfo.name,
    countryResolved: countryInfo.found,
    zone: countryInfo.zone,
    zoneCode: countryInfo.zoneMeta.code,
    zoneName: countryInfo.zoneMeta.name,
    zoneRegion: countryInfo.zoneMeta.region,
    transitDays: countryInfo.zoneMeta.transitDays,
    billedWeightKg: tariff.billedWeightKg,
    madAmount: tariff.madAmount,
    shippingUsd,
    usedPerKgRate: tariff.usedPerKgRate,
    perKgMad: tariff.perKgMad,
    maxTableKg: tariff.maxTableKg,
  };
}

// Top popular countries sorted first for checkout selectors, followed alphabetically by all remaining PDF destinations
const PRIORITY_CODES = ["US", "GB", "CA", "AU", "FR", "DE", "ES", "IT", "NL", "BE", "CH", "AE", "SA", "JP"];

export function getSelectableAramexCountries() {
  const priority = [];
  const rest = [];
  for (const c of ARAMEX_COUNTRIES) {
    if (PRIORITY_CODES.includes(c.code)) {
      priority.push(c);
    } else {
      rest.push(c);
    }
  }
  priority.sort((a, b) => PRIORITY_CODES.indexOf(a.code) - PRIORITY_CODES.indexOf(b.code));
  rest.sort((a, b) => a.name.localeCompare(b.name));
  return [...priority, ...rest];
}
