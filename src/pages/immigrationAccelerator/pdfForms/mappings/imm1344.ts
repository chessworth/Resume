import { AnswerContext, parseFormDate, splitName } from "../answerContext";

// IRCC IMM 1344 uses coded values for the Country and Province/State choice lists.
const CA_PROVINCE_CODES: Record<string, string> = {
  AB: "09", BC: "11", MB: "07", NB: "04", NL: "01", NS: "03", NT: "10",
  NU: "64", ON: "06", PE: "02", QC: "05", SK: "08", YT: "12",
};
const CA_PROVINCE_NAMES: Record<string, string> = {
  alberta: "09", "british columbia": "11", manitoba: "07", "new brunswick": "04",
  "newfoundland and labrador": "01", newfoundland: "01", "nova scotia": "03",
  "northwest territories": "10", nunavut: "64", ontario: "06",
  "prince edward island": "02", quebec: "05", "québec": "05", saskatchewan: "08", yukon: "12",
};
const isCanada = (value: string) => /^(canada|ca|can)$/i.test(value.trim());
const pdfCountryValue = (raw: string): string => {
  const value = raw.trim();
  if (!value) return "";
  return isCanada(value) ? "511" : value;
};
const pdfProvinceValue = (raw: string, countryRaw: string): string => {
  const value = raw.trim();
  if (!value) return "";
  const country = countryRaw.trim();
  if (!country || isCanada(country)) {
    const abbrev = value.toUpperCase();
    if (CA_PROVINCE_CODES[abbrev]) return CA_PROVINCE_CODES[abbrev];
    const byName = CA_PROVINCE_NAMES[value.toLowerCase()];
    if (byName) return byName;
  }
  return value;
};
import { PdfAssignment, PdfFormBuildOptions } from "../types";

const buildImm1344Assignments = (
  ctx: AnswerContext,
  options: PdfFormBuildOptions
): PdfAssignment[] => {
  const out: PdfAssignment[] = [];
  const add = (path: string, value: string | undefined | null) => {
    const clean = String(value ?? "").trim();
    if (clean) out.push({ path, value: clean });
  };

  const sponsorSection = "sponsor_personal_info";
  const paSection = "pa_personal_info";

  const sponsorDob = ctx.date("sponsor_dob", sponsorSection);
  const paDob = ctx.date("date_of_birth", paSection);
  const statusDate = ctx.date("date_attained_status", sponsorSection);
  const marriageDate = ctx.date("marriage_date", sponsorSection);

  // Sponsor identification
  add("form1/Part1/SponsorDetails/q1/FamilyName", ctx.text("sponsor_last_name", sponsorSection));
  add("form1/Part1/SponsorDetails/q1/GivenName", ctx.text("sponsor_first_name", sponsorSection));
  if (sponsorDob) {
    add("form1/Part1/SponsorDetails/q3-4-5/dob/DOBDay", sponsorDob.day);
    add("form1/Part1/SponsorDetails/q3-4-5/dob/DOBMonth", sponsorDob.month);
    add("form1/Part1/SponsorDetails/q3-4-5/dob/DOBYear", sponsorDob.year);
  }
  add("form1/Part1/SponsorDetails/q3-4-5/pob/PlaceBirthCity", ctx.text("sponsor_place_of_birth", sponsorSection));

  // Status in Canada (IRCC LOV codes: 1 = citizen by birth, 3 = naturalized citizen, 4 = permanent resident)
  const status = ctx.text("canadian_status", sponsorSection);
  if (status === "Permanent Resident") add("form1/Part1/SponsorDetails/q6New/StatusInCan", "4");
  else if (status === "Citizen") add("form1/Part1/SponsorDetails/q6New/StatusInCan", "3");
  add("form1/Part1/SponsorDetails/q7New/UCI", ctx.text("uci_number", sponsorSection));
  if (statusDate) {
    add("form1/Part1/SponsorDetails/q7New/DateStatInCan", statusDate.iso);
    add("form1/Part1/SponsorDetails/q7New/StatusDates/FromYr", statusDate.year);
    add("form1/Part1/SponsorDetails/q7New/StatusDates/FromMM", statusDate.month);
    add("form1/Part1/SponsorDetails/q7New/StatusDates/FromDD", statusDate.day);
  }

  // Marital information
  if (marriageDate) {
    add("form1/Part1/SponsorDetails/q8New/a-b/MaritalStatus", "01"); // Married
    add("form1/Part1/SponsorDetails/q8New/a-b/DateOfMarriage", marriageDate.iso);
    add("form1/Part1/SponsorDetails/q8New/a-b/MarriageDate/FromYr", marriageDate.year);
    add("form1/Part1/SponsorDetails/q8New/a-b/MarriageDate/FromMM", marriageDate.month);
    add("form1/Part1/SponsorDetails/q8New/a-b/MarriageDate/FromDD", marriageDate.day);
  }
  add("form1/Part1/SponsorDetails/q8New/c/FamilyName", ctx.text("last_name", paSection));
  add("form1/Part1/SponsorDetails/q8New/c/GivenName", ctx.text("first_name", paSection));

  const sponsorPrev = ctx.list("previous_marriages_repeater", "sponsor_previous_marriages");
  const sponsorPrevYes = ctx.bool("sponsor_previously_married", "sponsor_previous_marriages");
  if (sponsorPrevYes === true) add("form1/Part1/SponsorDetails/q9New/fullname/PrevMarriedIndicator", "Y");
  else if (sponsorPrevYes === false) add("form1/Part1/SponsorDetails/q9New/fullname/PrevMarriedIndicator", "N");
  if (sponsorPrev.length) {
    const prev = sponsorPrev[0];
    const prevName = splitName(prev?.prev_spouse_name);
    add("form1/Part1/SponsorDetails/q9New/fullname/PMFamilyName", prevName.family);
    add("form1/Part1/SponsorDetails/q9New/fullname/PMGivenName", prevName.given);
    const itemDate = (raw: any) => parseFormDate(raw);
    const prevDobParts = itemDate(prev?.prev_spouse_dob);
    if (prevDobParts) {
      add("form1/Part1/SponsorDetails/PrevSpouseDOB/DOBDay", prevDobParts.day);
      add("form1/Part1/SponsorDetails/PrevSpouseDOB/DOBMonth", prevDobParts.month);
      add("form1/Part1/SponsorDetails/PrevSpouseDOB/DOBYear", prevDobParts.year);
    }
    const from = itemDate(prev?.prev_marriage_date);
    const to = itemDate(prev?.prev_marriage_end);
    if (from) {
      add("form1/Part1/SponsorDetails/q9bNew/FromDate", from.iso);
      add("form1/Part1/SponsorDetails/q9bNew/PreviouslyMarriedDates/FromYr", from.year);
      add("form1/Part1/SponsorDetails/q9bNew/PreviouslyMarriedDates/FromMM", from.month);
      add("form1/Part1/SponsorDetails/q9bNew/PreviouslyMarriedDates/FromDD", from.day);
    }
    if (to) {
      add("form1/Part1/SponsorDetails/q9bNew/ToDate", to.iso);
      add("form1/Part1/SponsorDetails/q9bNew/PreviouslyMarriedDates/ToYr", to.year);
      add("form1/Part1/SponsorDetails/q9bNew/PreviouslyMarriedDates/ToMM", to.month);
      add("form1/Part1/SponsorDetails/q9bNew/PreviouslyMarriedDates/ToDD", to.day);
    }
  }

  // Sponsor contact details: structured address fields map to the IMM 1344 mailing and residential blocks.
  const addressParts = {
    poBox: ctx.text("sponsor_address_po_box", sponsorSection),
    aptUnit: ctx.text("sponsor_address_apt_unit", sponsorSection),
    streetNumber: ctx.text("sponsor_address_street_number", sponsorSection),
    streetName: ctx.text("sponsor_address_street_name", sponsorSection),
    city: ctx.text("sponsor_address_city", sponsorSection),
    provinceState: ctx.text("sponsor_address_province_state", sponsorSection),
    postalCode: ctx.text("sponsor_address_postal_code", sponsorSection),
    country: ctx.text("sponsor_address_country", sponsorSection),
  };
  const hasStructuredAddress = Object.values(addressParts).some((v) => v.trim() !== "");
  if (hasStructuredAddress) {
    const country = pdfCountryValue(addressParts.country);
    const province = pdfProvinceValue(addressParts.provinceState, addressParts.country);
    const mailing = "form1/Part1/SponsorContactInfo/q1";
    add(`${mailing}/AddressRow1/POBox`, addressParts.poBox);
    add(`${mailing}/AddressRow1/AptUnit`, addressParts.aptUnit);
    add(`${mailing}/AddressRow1/StreetNum`, addressParts.streetNumber);
    add(`${mailing}/AddressRow1/Streetname`, addressParts.streetName);
    add(`${mailing}/AddressRow2/CityTown`, addressParts.city);
    add(`${mailing}/AddressRow2/Country`, country);
    add(`${mailing}/AddressRow2/ProvinceState`, province);
    add(`${mailing}/AddressRow2/PostalCode`, addressParts.postalCode);

    const residential = "form1/Part1/SponsorContactInfo/q2";
    add(`${residential}/ResidentialAddressRow1/AptUnit`, addressParts.aptUnit);
    add(`${residential}/ResidentialAddressRow1/StreetNum`, addressParts.streetNumber);
    add(`${residential}/ResidentialAddressRow1/Streetname`, addressParts.streetName);
    add(`${residential}/ResidentialAddressRow1/CityTown`, addressParts.city);
    add(`${residential}/ResidentialAddressRow2/Country`, country);
    add(`${residential}/ResidentialAddressRow2/ProvinceState`, province);
    add(`${residential}/ResidentialAddressRow2/PostalCode`, addressParts.postalCode);
    add(`${residential}/SameAsMailingIndicator`, "Y");
  } else {
    // Backward compatibility for files created before structured sponsor address fields existed.
    const legacyAddress = ctx.text("current_address", sponsorSection);
    if (legacyAddress) {
      add("form1/Part1/SponsorContactInfo/q1/AddressRow1/Streetname", legacyAddress);
      add("form1/Part1/SponsorContactInfo/q2/SameAsMailingIndicator", "Y");
    }
  }
  const phone = ctx.text("phone_number", sponsorSection);
  if (phone) {
    const digits = phone.replace(/\D/g, "");
    if (digits.length === 10 || (digits.length === 11 && digits.startsWith("1"))) {
      const ten = digits.slice(-10);
      add("form1/Part1/SponsorContactInfo/q3-4/Phone/CanadaUS", "1");
      add("form1/Part1/SponsorContactInfo/q3-4/Phone/NANumber/AreaCode", ten.slice(0, 3));
      add("form1/Part1/SponsorContactInfo/q3-4/Phone/NANumber/FirstThree", ten.slice(3, 6));
      add("form1/Part1/SponsorContactInfo/q3-4/Phone/NANumber/LastFive", ten.slice(6));
    } else {
      add("form1/Part1/SponsorContactInfo/q3-4/Phone/Other", "1");
      add("form1/Part1/SponsorContactInfo/q3-4/Phone/IntlNumber/IntlNumber", phone);
    }
  }

  // Principal applicant details on the sponsor form
  add("form1/Part1/SponsorDetails/genDetails/q4/PAFamilyName", ctx.text("last_name", paSection));
  add("form1/Part1/SponsorDetails/genDetails/q4/PAGivenName", ctx.text("first_name", paSection));
  if (paDob) {
    add("form1/Part1/SponsorDetails/genDetails/PADOB/DOBYear", paDob.year);
    add("form1/Part1/SponsorDetails/genDetails/PADOB/DOBMonth", paDob.month);
    add("form1/Part1/SponsorDetails/genDetails/PADOB/DOBDay", paDob.day);
  }
  // Relationship to sponsor (IRCC LOV codes: 11 = spouse living outside Canada, 12 = spouse living in Canada)
  const isOutland = /outland/i.test(options.fileType || "");
  add("form1/Part1/SponsorDetails/genDetails/q5New/Relationship", isOutland ? "11" : "12");

  return out;
};

export default buildImm1344Assignments;
