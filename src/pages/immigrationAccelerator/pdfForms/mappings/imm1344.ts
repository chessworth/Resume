import { AnswerContext, parseFormDate, splitName } from "../answerContext";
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

  // Sponsor contact details. The intake stores one free-form address line; place it in the street field.
  const address = ctx.text("current_address", sponsorSection);
  if (address) {
    add("form1/Part1/SponsorContactInfo/q1/AddressRow1/Streetname", address);
    add("form1/Part1/SponsorContactInfo/q2/SameAsMailingIndicator", "Y");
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
