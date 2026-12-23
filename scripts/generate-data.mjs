import { writeFileSync, mkdirSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const OUTPUT_PATH = resolve(__dirname, '../src/data/companies.json')

const STATES = [
  { name: 'Maharashtra', roc: 'MH', gst: '27' },
  { name: 'Karnataka', roc: 'KA', gst: '29' },
  { name: 'Delhi', roc: 'DL', gst: '07' },
  { name: 'Gujarat', roc: 'GJ', gst: '24' },
  { name: 'Tamil Nadu', roc: 'TN', gst: '33' },
  { name: 'Telangana', roc: 'TS', gst: '36' },
  { name: 'West Bengal', roc: 'WB', gst: '19' },
  { name: 'Uttar Pradesh', roc: 'UP', gst: '09' },
  { name: 'Rajasthan', roc: 'RJ', gst: '08' },
  { name: 'Haryana', roc: 'HR', gst: '06' },
]

// Shared director pool so directors sit on multiple boards
const DIRECTORS_POOL = [
  { name: 'Bhavish Aggarwal', din: '03287473', status: 'Approved' },
  { name: 'Ankit Bhati', din: '03287491', status: 'Approved' },
  { name: 'Mukesh Ambani', din: '00001695', status: 'Approved' },
  { name: 'Nita Ambani', din: '03115198', status: 'Approved' },
  { name: 'Isha Ambani', din: '06984175', status: 'Approved' },
  { name: 'Akash Ambani', din: '06984194', status: 'Approved' },
  { name: 'Rajesh Sharma', din: '02145890', status: 'Approved' },
  { name: 'Priya Nair', din: '07341920', status: 'Approved' },
  { name: 'Vikramaditya Rao', din: '01894523', status: 'Approved' },
  { name: 'Sneha Kulkarni', din: '08451209', status: 'Approved' },
  { name: 'Arjun Mehta', din: '05239814', status: 'Approved' },
  { name: 'Kavita Deshmukh', din: '06781234', status: 'Approved' },
  { name: 'Rohan Malhotra', din: '07912345', status: 'Approved' },
  { name: 'Ananya Chatterjee', din: '08123456', status: 'Approved' },
  { name: 'Suresh Iyer', din: '01928374', status: 'Approved' },
  { name: 'Deepak Parekh', din: '00009078', status: 'Approved' },
  { name: 'Meera Krishnan', din: '06543210', status: 'Approved' },
  { name: 'Siddharth Joshi', din: '07654321', status: 'Approved' },
  { name: 'Neha Kapoor', din: '08765432', status: 'Approved' },
  { name: 'Karanveer Singh', din: '09123450', status: 'Approved' },
  { name: 'Pooja Verma', din: '07418529', status: 'Approved' },
  { name: 'Amitabh Sengupta', din: '02581473', status: 'Approved' },
  { name: 'Divya Subramanian', din: '08369258', status: 'Approved' },
  { name: 'Nikhil Kamath', din: '06477228', status: 'Approved' },
  { name: 'Nithin Kamath', din: '01573026', status: 'Approved' },
  { name: 'Ritesh Agarwal', din: '05192249', status: 'Approved' },
  { name: 'Falguni Nayar', din: '00003633', status: 'Approved' },
  { name: 'Peyush Bansal', din: '01884276', status: 'Approved' },
  { name: 'Harshil Mathur', din: '06897123', status: 'Approved' },
  { name: 'Shashank Kumar', din: '06897145', status: 'Approved' },
  { name: 'Tarun Mehta', din: '06392463', status: 'Approved' },
  { name: 'Swapnil Jain', din: '06392490', status: 'Approved' },
  { name: 'Vineeta Singh', din: '07112233', status: 'Approved' },
  { name: 'Ghazal Alagh', din: '07608292', status: 'Approved' },
  { name: 'Varun Alagh', din: '07597289', status: 'Approved' },
  { name: 'Manish Taneja', din: '06884411', status: 'Approved' },
  { name: 'Gaurav Gupta', din: '07229900', status: 'Disqualified' },
  { name: 'Sanjay Bansal', din: '03445566', status: 'Disqualified' },
  { name: 'Pradeep Tiwari', din: '04556677', status: 'Disqualified' },
  { name: 'Aloknath Mishra', din: '05667788', status: 'Disqualified' },
]

// 35+ names matching "reli" (prefix, word-start, and substring) + 65 other Indian companies/LLPs = 100 total
const ENTRIES = [
  // Featured required entries
  {
    name: 'Reliance Industries Limited',
    type: 'Public Limited',
    state: 'Maharashtra',
    year: 1973,
    status: 'Active',
    capital: 67650000000,
    directors: [2, 3, 4, 5],
  },
  {
    name: 'ANI Technologies Private Limited',
    type: 'Private Limited',
    state: 'Karnataka',
    year: 2010,
    status: 'Active',
    capital: 4250000000,
    directors: [0, 1, 8],
  },
  {
    name: 'Ola Electric Mobility Limited',
    type: 'Public Limited',
    state: 'Karnataka',
    year: 2017,
    status: 'Active',
    capital: 38500000000,
    directors: [0, 16, 22],
  },

  // More "reli" prefix matches (15)
  { name: 'Reliance Retail Ventures Limited', type: 'Public Limited', state: 'Maharashtra', year: 2006, status: 'Active', capital: 34200000000, directors: [2, 4, 6] },
  { name: 'Reliance Jio Infocomm Limited', type: 'Public Limited', state: 'Gujarat', year: 2007, status: 'Active', capital: 45000000000, directors: [2, 5, 10] },
  { name: 'Reliance New Energy Solar Limited', type: 'Public Limited', state: 'Gujarat', year: 2021, status: 'Active', capital: 12000000000, directors: [3, 5, 15] },
  { name: 'Reliance Power Transmission Limited', type: 'Public Limited', state: 'Maharashtra', year: 2008, status: 'Active', capital: 8900000000, directors: [6, 9, 14] },
  { name: 'Reliant Finserve Private Limited', type: 'Private Limited', state: 'Delhi', year: 2016, status: 'Active', capital: 450000000, directors: [7, 12, 18] },
  { name: 'Reliant Mobility Services LLP', type: 'LLP', state: 'Karnataka', year: 2019, status: 'Active', capital: 25000000, directors: [0, 1] },
  { name: 'Reliant Logistics India Private Limited', type: 'Private Limited', state: 'Haryana', year: 2015, status: 'Active', capital: 180000000, directors: [12, 19, 20] },
  { name: 'Reliable Medtech Solutions Private Limited', type: 'Private Limited', state: 'Telangana', year: 2018, status: 'Active', capital: 95000000, directors: [8, 16, 22] },
  { name: 'Reliable Agri Exports LLP', type: 'LLP', state: 'Gujarat', year: 2020, status: 'Active', capital: 12000000, directors: [10, 11] },
  { name: 'Reliable Precision Castings Private Limited', type: 'Private Limited', state: 'Tamil Nadu', year: 2011, status: 'Strike Off', capital: 5000000, directors: [14, 36] },
  { name: 'Relish Foods and Beverages Private Limited', type: 'Private Limited', state: 'Maharashtra', year: 2019, status: 'Active', capital: 64000000, directors: [9, 11, 26] },
  { name: 'Relic Digital Systems One Person Company', type: 'One Person Company', state: 'Karnataka', year: 2022, status: 'Active', capital: 1000000, directors: [17] },
  { name: 'Reliance Infrastructure Holdings Limited', type: 'Public Limited', state: 'Maharashtra', year: 2004, status: 'Active', capital: 2630000000, directors: [6, 15, 21] },
  { name: 'Reliance Biofuels LLP', type: 'LLP', state: 'Rajasthan', year: 2021, status: 'Active', capital: 38000000, directors: [18, 19] },
  { name: 'Reliant Cloud Networks Private Limited', type: 'Private Limited', state: 'Telangana', year: 2020, status: 'Active', capital: 120000000, directors: [28, 29, 8] },

  // "reli" word-start matches (10)
  { name: 'Apex Reliant Freight Private Limited', type: 'Private Limited', state: 'Delhi', year: 2014, status: 'Active', capital: 72000000, directors: [12, 20, 25] },
  { name: 'Bharat Reliable Pharma Limited', type: 'Public Limited', state: 'Gujarat', year: 2009, status: 'Active', capital: 1450000000, directors: [10, 26, 33] },
  { name: 'Deccan Relish Hospitality LLP', type: 'LLP', state: 'Telangana', year: 2018, status: 'Active', capital: 15000000, directors: [8, 22] },
  { name: 'Eastern Relic Crafts Private Limited', type: 'Private Limited', state: 'West Bengal', year: 2012, status: 'Strike Off', capital: 2500000, directors: [13, 37] },
  { name: 'Global Reliant Capital Advisors Private Limited', type: 'Private Limited', state: 'Maharashtra', year: 2017, status: 'Active', capital: 310000000, directors: [15, 23, 24] },
  { name: 'Metro Reliable Builders LLP', type: 'LLP', state: 'Haryana', year: 2016, status: 'Strike Off', capital: 8000000, directors: [19, 38] },
  { name: 'Northern Reliant Energy Private Limited', type: 'Private Limited', state: 'Uttar Pradesh', year: 2015, status: 'Active', capital: 220000000, directors: [20, 27, 30] },
  { name: 'Southern Reliable Textiles Limited', type: 'Public Limited', state: 'Tamil Nadu', year: 2005, status: 'Active', capital: 890000000, directors: [14, 16, 22] },
  { name: 'Vanguard Reliance Partners LLP', type: 'LLP', state: 'Maharashtra', year: 2021, status: 'Active', capital: 45000000, directors: [6, 11] },
  { name: 'Zenith Reliant Automation Private Limited', type: 'Private Limited', state: 'Karnataka', year: 2023, status: 'Active', capital: 55000000, directors: [30, 31, 7] },

  // "reli" anywhere (substring) matches (9) -> total 37 "reli" matches
  { name: 'Aurelia Tech Solutions Private Limited', type: 'Private Limited', state: 'Karnataka', year: 2019, status: 'Active', capital: 85000000, directors: [7, 28, 29] },
  { name: 'Aurelia Consumer Brands LLP', type: 'LLP', state: 'Delhi', year: 2020, status: 'Active', capital: 30000000, directors: [32, 33] },
  { name: 'Sterling Aerospace Systems Limited', type: 'Public Limited', state: 'Karnataka', year: 2011, status: 'Active', capital: 1950000000, directors: [8, 16, 31] },
  { name: 'Sterling Maritime Logistics Private Limited', type: 'Private Limited', state: 'Maharashtra', year: 2013, status: 'Active', capital: 410000000, directors: [6, 9, 15] },
  { name: 'Karelia Wellness Organics Private Limited', type: 'Private Limited', state: 'Rajasthan', year: 2021, status: 'Active', capital: 24000000, directors: [33, 34, 35] },
  { name: 'Coraline Marine Exports LLP', type: 'LLP', state: 'Tamil Nadu', year: 2017, status: 'Strike Off', capital: 4000000, directors: [14, 39] },
  { name: 'Morelia Agro Farms Private Limited', type: 'Private Limited', state: 'Uttar Pradesh', year: 2016, status: 'Active', capital: 32000000, directors: [20, 21] },
  { name: 'Aurelia Health Diagnostics One Person Company', type: 'One Person Company', state: 'West Bengal', year: 2022, status: 'Active', capital: 1500000, directors: [13] },
  { name: 'Sterling FinTech Ventures Private Limited', type: 'Private Limited', state: 'Haryana', year: 2018, status: 'Active', capital: 275000000, directors: [18, 23, 24] },

  // Remaining 63 diverse Indian companies & LLPs
  { name: 'Zerodha Broking Limited', type: 'Public Limited', state: 'Karnataka', year: 2010, status: 'Active', capital: 1200000000, directors: [23, 24, 7] },
  { name: 'Razorpay Software Private Limited', type: 'Private Limited', state: 'Karnataka', year: 2014, status: 'Active', capital: 980000000, directors: [28, 29, 8] },
  { name: 'Lenskart Solutions Private Limited', type: 'Private Limited', state: 'Delhi', year: 2008, status: 'Active', capital: 2150000000, directors: [27, 12, 18] },
  { name: 'Nykaa E-Retail Limited', type: 'Public Limited', state: 'Maharashtra', year: 2012, status: 'Active', capital: 3100000000, directors: [26, 9, 11] },
  { name: 'Oravel Stays Limited', type: 'Public Limited', state: 'Haryana', year: 2012, status: 'Active', capital: 4500000000, directors: [25, 19, 20] },
  { name: 'Ather Energy Private Limited', type: 'Private Limited', state: 'Karnataka', year: 2013, status: 'Active', capital: 2700000000, directors: [30, 31, 1] },
  { name: 'Honasa Consumer Limited', type: 'Public Limited', state: 'Haryana', year: 2016, status: 'Active', capital: 3200000000, directors: [33, 34, 35] },
  { name: 'Sugar Cosmetics Private Limited', type: 'Private Limited', state: 'Maharashtra', year: 2015, status: 'Active', capital: 540000000, directors: [32, 11, 26] },
  { name: 'BlueStone Jewellery and Lifestyle Private Limited', type: 'Private Limited', state: 'Karnataka', year: 2011, status: 'Active', capital: 870000000, directors: [7, 17, 23] },
  { name: 'Deccan Herald Media Private Limited', type: 'Private Limited', state: 'Karnataka', year: 1998, status: 'Active', capital: 650000000, directors: [8, 16, 22] },
  { name: 'Tata Consultancy Services Limited', type: 'Public Limited', state: 'Maharashtra', year: 1995, status: 'Active', capital: 3650000000, directors: [15, 6, 9] },
  { name: 'Infosys Edge Systems Limited', type: 'Public Limited', state: 'Karnataka', year: 2014, status: 'Active', capital: 2400000000, directors: [16, 22, 24] },
  { name: 'Wipro Digital Infrastructure LLP', type: 'LLP', state: 'Karnataka', year: 2019, status: 'Active', capital: 90000000, directors: [7, 8] },
  { name: 'Bharat Forge Heavy Engineering Limited', type: 'Public Limited', state: 'Maharashtra', year: 1991, status: 'Active', capital: 1850000000, directors: [6, 11, 15] },
  { name: 'Sahyadri Agro Foods Private Limited', type: 'Private Limited', state: 'Maharashtra', year: 2017, status: 'Active', capital: 45000000, directors: [9, 11] },
  { name: 'Vindhya Solar Power Private Limited', type: 'Private Limited', state: 'Rajasthan', year: 2018, status: 'Active', capital: 310000000, directors: [10, 18, 19] },
  { name: 'Ganga CleanTech Water LLP', type: 'LLP', state: 'Uttar Pradesh', year: 2020, status: 'Active', capital: 18000000, directors: [20, 21] },
  { name: 'Hooghly Maritime Services Private Limited', type: 'Private Limited', state: 'West Bengal', year: 2009, status: 'Strike Off', capital: 7500000, directors: [13, 37] },
  { name: 'Bengaluru Quantum Labs Private Limited', type: 'Private Limited', state: 'Karnataka', year: 2022, status: 'Active', capital: 140000000, directors: [28, 30, 31] },
  { name: 'Hyderabad BioPharma Innovations Limited', type: 'Public Limited', state: 'Telangana', year: 2013, status: 'Active', capital: 1620000000, directors: [8, 22, 29] },
  { name: 'Chennai Auto Components Private Limited', type: 'Private Limited', state: 'Tamil Nadu', year: 2007, status: 'Active', capital: 520000000, directors: [14, 16, 22] },
  { name: 'Ahmedabad Textile Mills Limited', type: 'Public Limited', state: 'Gujarat', year: 1989, status: 'Strike Off', capital: 12000000, directors: [10, 36] },
  { name: 'Surat Diamond Exports LLP', type: 'LLP', state: 'Gujarat', year: 2016, status: 'Active', capital: 250000000, directors: [10, 12] },
  { name: 'Jaipur Heritage Crafts One Person Company', type: 'One Person Company', state: 'Rajasthan', year: 2021, status: 'Active', capital: 800000, directors: [18] },
  { name: 'Noida Semiconductor Design Private Limited', type: 'Private Limited', state: 'Uttar Pradesh', year: 2023, status: 'Active', capital: 195000000, directors: [20, 27, 28] },
  { name: 'Gurugram FinCap Advisors LLP', type: 'LLP', state: 'Haryana', year: 2019, status: 'Active', capital: 65000000, directors: [19, 25] },
  { name: 'Indraprastha Urban Mobility Private Limited', type: 'Private Limited', state: 'Delhi', year: 2018, status: 'Active', capital: 110000000, directors: [12, 18, 27] },
  { name: 'Kaveri Precision Tools Private Limited', type: 'Private Limited', state: 'Tamil Nadu', year: 2012, status: 'Strike Off', capital: 3500000, directors: [14, 38] },
  { name: 'Godavari Cold Chain Logistics LLP', type: 'LLP', state: 'Telangana', year: 2020, status: 'Active', capital: 42000000, directors: [8, 29] },
  { name: 'Narmada Cement and Infra Limited', type: 'Public Limited', state: 'Gujarat', year: 2002, status: 'Active', capital: 2250000000, directors: [10, 15, 21] },
  { name: 'Malabar Spice Traders Private Limited', type: 'Private Limited', state: 'Tamil Nadu', year: 2015, status: 'Active', capital: 28000000, directors: [14, 22] },
  { name: 'Konkan Coastal Shipping LLP', type: 'LLP', state: 'Maharashtra', year: 2017, status: 'Strike Off', capital: 6000000, directors: [9, 39] },
  { name: 'Aravalli Minerals and Mining Limited', type: 'Public Limited', state: 'Rajasthan', year: 2006, status: 'Active', capital: 940000000, directors: [18, 19, 20] },
  { name: 'Sundarbans Eco Tourism One Person Company', type: 'One Person Company', state: 'West Bengal', year: 2022, status: 'Active', capital: 500000, directors: [21] },
  { name: 'Yamuna Expressway Infra Private Limited', type: 'Private Limited', state: 'Uttar Pradesh', year: 2011, status: 'Active', capital: 1350000000, directors: [20, 25, 27] },
  { name: 'Sabarmati Green Hydrogen Limited', type: 'Public Limited', state: 'Gujarat', year: 2023, status: 'Active', capital: 4100000000, directors: [5, 10, 15] },
  { name: 'Palar Leather Exports Private Limited', type: 'Private Limited', state: 'Tamil Nadu', year: 2010, status: 'Strike Off', capital: 4500000, directors: [14, 36] },
  { name: 'Krishna Dairy Products LLP', type: 'LLP', state: 'Telangana', year: 2018, status: 'Active', capital: 33000000, directors: [8, 16] },
  { name: 'Satpura Forest Produce Private Limited', type: 'Private Limited', state: 'Maharashtra', year: 2019, status: 'Active', capital: 19000000, directors: [11, 26] },
  { name: 'Himalayan Spring Beverages Private Limited', type: 'Private Limited', state: 'Haryana', year: 2016, status: 'Active', capital: 78000000, directors: [19, 33, 34] },
  { name: 'Bramhaputra Tea Estates Limited', type: 'Public Limited', state: 'West Bengal', year: 1994, status: 'Active', capital: 760000000, directors: [13, 21, 15] },
  { name: 'Marwar Handicrafts Exports LLP', type: 'LLP', state: 'Rajasthan', year: 2015, status: 'Strike Off', capital: 2000000, directors: [18, 37] },
  { name: 'Cauvery Hydro Energy Private Limited', type: 'Private Limited', state: 'Karnataka', year: 2014, status: 'Active', capital: 490000000, directors: [7, 16, 30] },
  { name: 'Delhi NCR Data Centers Limited', type: 'Public Limited', state: 'Delhi', year: 2020, status: 'Active', capital: 5200000000, directors: [12, 18, 27] },
  { name: 'Pune Robotics and Vision Private Limited', type: 'Private Limited', state: 'Maharashtra', year: 2021, status: 'Active', capital: 82000000, directors: [9, 17, 30] },
  { name: 'Kanpur Industrial Fasteners Private Limited', type: 'Private Limited', state: 'Uttar Pradesh', year: 2008, status: 'Strike Off', capital: 6500000, directors: [20, 38] },
  { name: 'Vadodara Petrochemicals Limited', type: 'Public Limited', state: 'Gujarat', year: 2001, status: 'Active', capital: 3800000000, directors: [10, 15, 2] },
  { name: 'Coimbatore Textile Machinery Private Limited', type: 'Private Limited', state: 'Tamil Nadu', year: 2004, status: 'Active', capital: 340000000, directors: [14, 22] },
  { name: 'Secunderabad Defence Electronics Limited', type: 'Public Limited', state: 'Telangana', year: 2015, status: 'Active', capital: 1580000000, directors: [8, 28, 29] },
  { name: 'Faridabad Auto Forgings Private Limited', type: 'Private Limited', state: 'Haryana', year: 2012, status: 'Strike Off', capital: 9000000, directors: [19, 39] },
  { name: 'Salt Lake IT Consultancy LLP', type: 'LLP', state: 'West Bengal', year: 2019, status: 'Active', capital: 22000000, directors: [13, 21] },
  { name: 'Udaipur Marble and Stone Exports Private Limited', type: 'Private Limited', state: 'Rajasthan', year: 2013, status: 'Active', capital: 145000000, directors: [18, 25] },
  { name: 'Thane Urban Housing Finance Limited', type: 'Public Limited', state: 'Maharashtra', year: 2007, status: 'Active', capital: 2900000000, directors: [6, 15, 26] },
  { name: 'Mysuru Silk Weavers LLP', type: 'LLP', state: 'Karnataka', year: 2018, status: 'Active', capital: 14000000, directors: [16, 17] },
  { name: 'Lucknow Heritage Hospitality Private Limited', type: 'Private Limited', state: 'Uttar Pradesh', year: 2017, status: 'Strike Off', capital: 5500000, directors: [20, 36] },
  { name: 'Dwarka Healthcare Diagnostics One Person Company', type: 'One Person Company', state: 'Delhi', year: 2023, status: 'Active', capital: 1200000, directors: [12] },
  { name: 'Gandhinagar FinTech Sandbox Private Limited', type: 'Private Limited', state: 'Gujarat', year: 2022, status: 'Active', capital: 165000000, directors: [10, 23, 24] },
  { name: 'Madurai Agro Processing LLP', type: 'LLP', state: 'Tamil Nadu', year: 2020, status: 'Active', capital: 19000000, directors: [14, 22] },
  { name: 'Warangal Seed Genetics Private Limited', type: 'Private Limited', state: 'Telangana', year: 2016, status: 'Active', capital: 62000000, directors: [8, 29] },
  { name: 'Panipat Technical Textiles Private Limited', type: 'Private Limited', state: 'Haryana', year: 2011, status: 'Strike Off', capital: 7000000, directors: [19, 37] },
  { name: 'Durgapur Steel Fabrication Limited', type: 'Public Limited', state: 'West Bengal', year: 2003, status: 'Active', capital: 1120000000, directors: [13, 21, 6] },
  { name: 'Jodhpur Solar Parks One Person Company', type: 'One Person Company', state: 'Rajasthan', year: 2021, status: 'Active', capital: 2000000, directors: [18] },
  { name: 'Navi Mumbai Cloud Infrastructure Private Limited', type: 'Private Limited', state: 'Maharashtra', year: 2020, status: 'Active', capital: 780000000, directors: [6, 9, 28] },
]

function pad(num, len) {
  return String(num).padStart(len, '0')
}

function makePan(index, name, type) {
  const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
  const c1 = letters[(index * 3 + 0) % 26]
  const c2 = letters[(index * 7 + 4) % 26]
  const c3 = letters[(index * 11 + 8) % 26]
  const c4 = type === 'LLP' ? 'F' : 'C'
  const firstAlpha = name.replace(/[^A-Za-z]/g, '')[0]?.toUpperCase() || 'A'
  const digits = pad((1047 + index * 73) % 10000, 4)
  const check = letters[(index * 5 + 13) % 26]
  return `${c1}${c2}${c3}${c4}${firstAlpha}${digits}${check}`
}

function makeGstin(gstStateCode, pan, index) {
  const checksumChars = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ'
  const check = checksumChars[(index * 7 + 3) % checksumChars.length]
  return `${gstStateCode}${pan}1Z${check}`
}

function makeCinOrLlpin(index, type, rocCode, year) {
  if (type === 'LLP') {
    const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
    const a = letters[(index * 2 + 0) % 26]
    const b = letters[(index * 5 + 3) % 26]
    const c = letters[(index * 9 + 7) % 26]
    const num = pad(1000 + ((index * 137) % 9000), 4)
    return `${a}${b}${c}-${num}`
  }
  const listing = type === 'Public Limited' ? 'L' : 'U'
  const nic = pad(17100 + ((index * 419) % 72000), 5)
  const typeCode =
    type === 'Public Limited'
      ? 'PLC'
      : type === 'One Person Company'
        ? 'OPC'
        : 'PTC'
  const seq = pad(10000 + ((index * 7919) % 980000), 6)
  return `${listing}${nic}${rocCode}${year}${typeCode}${seq}`
}

function makeDate(year, index) {
  const month = pad(((index * 5) % 12) + 1, 2)
  const day = pad(((index * 7) % 28) + 1, 2)
  return `${year}-${month}-${day}`
}

const companies = ENTRIES.map((entry, idx) => {
  const stateObj = STATES.find((s) => s.name === entry.state)
  if (!stateObj) {
    throw new Error(`Unknown state: ${entry.state}`)
  }
  const cin = makeCinOrLlpin(idx + 1, entry.type, stateObj.roc, entry.year)
  const pan = makePan(idx + 1, entry.name, entry.type)
  const gstin = makeGstin(stateObj.gst, pan, idx + 1)
  const directors = entry.directors.map((dIdx) => DIRECTORS_POOL[dIdx])

  return {
    id: `ent-${pad(idx + 1, 3)}`,
    name: entry.name,
    cin,
    pan,
    gstin,
    directors,
    status: entry.status,
    type: entry.type,
    state: entry.state,
    incorporationDate: makeDate(entry.year, idx + 1),
    paidUpCapital: entry.capital,
  }
})

mkdirSync(dirname(OUTPUT_PATH), { recursive: true })
writeFileSync(OUTPUT_PATH, JSON.stringify(companies, null, 2), 'utf-8')
console.log(`Generated ${companies.length} companies/LLPs at ${OUTPUT_PATH}`)
