import type { Faker } from "@faker-js/faker";
import type { FieldType } from "./mock-core";

/**
 * Synthetic Indian test data: names, places with matching state, PIN prefix
 * and GST state code, and identifiers that follow the official formats (PAN,
 * GSTIN with its check character, IFSC) without belonging to anyone. Bank
 * codes are invented letters, never a real bank's code.
 */

const MALE = [
  "Aarav", "Vihaan", "Arjun", "Kabir", "Rohan", "Aditya", "Siddharth", "Karthik", "Rahul", "Vikram",
  "Ishaan", "Pranav", "Nikhil", "Sanjay", "Harsh", "Manish", "Rajesh", "Suresh", "Abhishek", "Varun",
  "Dev", "Yash", "Omkar", "Tushar", "Gaurav", "Imran", "Farhan", "Joseph", "Gurpreet", "Anand",
];
const FEMALE = [
  "Ananya", "Diya", "Aditi", "Priya", "Kavya", "Meera", "Isha", "Neha", "Pooja", "Sneha",
  "Riya", "Shreya", "Lakshmi", "Divya", "Anjali", "Nandini", "Sana", "Ayesha", "Harpreet", "Tanvi",
  "Pallavi", "Swati", "Deepika", "Aishwarya", "Gayatri", "Mansi", "Rekha", "Sunita", "Maria", "Fatima",
];
const LAST = [
  "Sharma", "Verma", "Iyer", "Nair", "Reddy", "Patel", "Shah", "Mehta", "Gupta", "Agarwal",
  "Singh", "Kaur", "Joshi", "Kulkarni", "Deshpande", "Banerjee", "Chatterjee", "Das", "Mukherjee", "Rao",
  "Menon", "Pillai", "Khan", "Qureshi", "Fernandes", "D'Souza", "Bhat", "Hegde", "Mishra", "Pandey",
  "Saxena", "Chauhan", "Yadav", "Naidu", "Gill", "Malhotra", "Kapoor", "Bose", "Sen", "Thakur",
];
const STREETS = ["MG Road", "Station Road", "Gandhi Nagar", "Nehru Street", "Park Avenue", "Lake View Road", "Temple Street", "Main Bazaar", "Ring Road", "Hill Road", "Church Street", "Market Road"];

export type IndianPlace = { city: string; state: string; gst: string; pin: string; areas: string[] };

/** City → state, GST state code and the first three digits of its PIN codes. */
export const IN_PLACES: IndianPlace[] = [
  { city: "Mumbai", state: "Maharashtra", gst: "27", pin: "400", areas: ["Andheri West", "Bandra East", "Powai", "Dadar"] },
  { city: "Pune", state: "Maharashtra", gst: "27", pin: "411", areas: ["Kothrud", "Baner", "Hadapsar", "Viman Nagar"] },
  { city: "Nagpur", state: "Maharashtra", gst: "27", pin: "440", areas: ["Dharampeth", "Sadar", "Manish Nagar"] },
  { city: "Bengaluru", state: "Karnataka", gst: "29", pin: "560", areas: ["Indiranagar", "Koramangala", "Whitefield", "Jayanagar"] },
  { city: "Mysuru", state: "Karnataka", gst: "29", pin: "570", areas: ["Gokulam", "Kuvempunagar", "Vijayanagar"] },
  { city: "Chennai", state: "Tamil Nadu", gst: "33", pin: "600", areas: ["Adyar", "T. Nagar", "Velachery", "Anna Nagar"] },
  { city: "Coimbatore", state: "Tamil Nadu", gst: "33", pin: "641", areas: ["RS Puram", "Peelamedu", "Saibaba Colony"] },
  { city: "Hyderabad", state: "Telangana", gst: "36", pin: "500", areas: ["Gachibowli", "Banjara Hills", "Kukatpally", "Madhapur"] },
  { city: "Visakhapatnam", state: "Andhra Pradesh", gst: "37", pin: "530", areas: ["MVP Colony", "Dwaraka Nagar", "Gajuwaka"] },
  { city: "Kolkata", state: "West Bengal", gst: "19", pin: "700", areas: ["Salt Lake", "Ballygunge", "New Town", "Behala"] },
  { city: "New Delhi", state: "Delhi", gst: "07", pin: "110", areas: ["Saket", "Dwarka", "Karol Bagh", "Rohini"] },
  { city: "Gurugram", state: "Haryana", gst: "06", pin: "122", areas: ["DLF Phase 2", "Sohna Road", "Sector 56"] },
  { city: "Noida", state: "Uttar Pradesh", gst: "09", pin: "201", areas: ["Sector 18", "Sector 62", "Sector 137"] },
  { city: "Lucknow", state: "Uttar Pradesh", gst: "09", pin: "226", areas: ["Gomti Nagar", "Hazratganj", "Aliganj"] },
  { city: "Ahmedabad", state: "Gujarat", gst: "24", pin: "380", areas: ["Navrangpura", "Satellite", "Maninagar", "Bopal"] },
  { city: "Surat", state: "Gujarat", gst: "24", pin: "395", areas: ["Adajan", "Vesu", "Athwa"] },
  { city: "Jaipur", state: "Rajasthan", gst: "08", pin: "302", areas: ["Malviya Nagar", "Vaishali Nagar", "C-Scheme"] },
  { city: "Kochi", state: "Kerala", gst: "32", pin: "682", areas: ["Kakkanad", "Edappally", "Fort Kochi"] },
  { city: "Thiruvananthapuram", state: "Kerala", gst: "32", pin: "695", areas: ["Pattom", "Kowdiar", "Vazhuthacaud"] },
  { city: "Chandigarh", state: "Chandigarh", gst: "04", pin: "160", areas: ["Sector 17", "Sector 35", "Sector 22"] },
  { city: "Bhopal", state: "Madhya Pradesh", gst: "23", pin: "462", areas: ["Arera Colony", "MP Nagar", "Kolar Road"] },
  { city: "Indore", state: "Madhya Pradesh", gst: "23", pin: "452", areas: ["Vijay Nagar", "Palasia", "Rajwada"] },
  { city: "Patna", state: "Bihar", gst: "10", pin: "800", areas: ["Boring Road", "Kankarbagh", "Patliputra"] },
  { city: "Bhubaneswar", state: "Odisha", gst: "21", pin: "751", areas: ["Saheed Nagar", "Patia", "Nayapalli"] },
  { city: "Guwahati", state: "Assam", gst: "18", pin: "781", areas: ["Dispur", "Zoo Road", "Beltola"] },
  { city: "Dehradun", state: "Uttarakhand", gst: "05", pin: "248", areas: ["Rajpur Road", "Clement Town", "Vasant Vihar"] },
];

export const IN_PERSON_TYPES = new Set<FieldType>(["inFirstName", "inLastName", "inFullName"]);
export const IN_PLACE_TYPES = new Set<FieldType>(["inPhone", "inAddress", "inCity", "inState", "inPin", "pan", "gstin", "ifsc"]);

export type IndianRow = { place: IndianPlace; first: string; last: string; cache: { pan?: string } };

export function indianPerson(faker: Faker, sex: string): { first: string; last: string } {
  return { first: faker.helpers.arrayElement(sex === "female" ? FEMALE : MALE), last: faker.helpers.arrayElement(LAST) };
}

export function indianPlace(faker: Faker): IndianPlace {
  return faker.helpers.arrayElement(IN_PLACES);
}

const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const GST_CHARS = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";

/** The 15th character of a GSTIN, computed from the first 14 (base-36 weighted sum). */
export function gstinCheckChar(first14: string): string {
  let sum = 0;
  for (let i = 0; i < 14; i++) {
    const v = GST_CHARS.indexOf(first14[i].toUpperCase());
    if (v < 0) throw new Error(`Invalid GSTIN character "${first14[i]}"`);
    const prod = v * (i % 2 === 0 ? 1 : 2);
    sum += Math.floor(prod / 36) + (prod % 36);
  }
  return GST_CHARS[(36 - (sum % 36)) % 36];
}

/** AAAPL1234C: 3 letters, holder type (P person, C company, F firm…), name initial, 4 digits, a letter. */
export function makePan(faker: Faker, lastName: string): string {
  const holder = faker.helpers.weightedArrayElement([
    { value: "P", weight: 6 },
    { value: "C", weight: 2 },
    { value: "F", weight: 1 },
    { value: "H", weight: 1 },
  ]);
  const initial = holder === "P" && /^[A-Za-z]/.test(lastName) ? lastName[0].toUpperCase() : faker.helpers.arrayElement([...LETTERS]);
  const three = Array.from({ length: 3 }, () => faker.helpers.arrayElement([...LETTERS])).join("");
  return `${three}${holder}${initial}${faker.string.numeric(4)}${faker.helpers.arrayElement([...LETTERS])}`;
}

export function indianValue(faker: Faker, type: FieldType, r: IndianRow): string {
  const pan = () => (r.cache.pan ??= makePan(faker, r.last));
  switch (type) {
    case "inFirstName":
      return r.first;
    case "inLastName":
      return r.last;
    case "inFullName":
      return `${r.first} ${r.last}`;
    case "inPhone":
      return `+91 ${faker.helpers.arrayElement(["6", "7", "8", "9"])}${faker.string.numeric(4)} ${faker.string.numeric(5)}`;
    case "inAddress":
      return `${faker.number.int({ min: 1, max: 480 })}, ${faker.helpers.arrayElement(STREETS)}, ${faker.helpers.arrayElement(r.place.areas)}`;
    case "inCity":
      return r.place.city;
    case "inState":
      return r.place.state;
    case "inPin":
      return `${r.place.pin}${faker.string.numeric(3)}`;
    case "pan":
      return pan();
    case "gstin": {
      // State code + the row's PAN + registration number + "Z" + check character.
      const first14 = `${r.place.gst}${pan()}${faker.helpers.arrayElement(["1", "1", "1", "2"])}Z`;
      return first14 + gstinCheckChar(first14);
    }
    case "ifsc":
      return `${Array.from({ length: 4 }, () => faker.helpers.arrayElement([...LETTERS])).join("")}0${faker.string.numeric(6)}`;
    default:
      return "";
  }
}
