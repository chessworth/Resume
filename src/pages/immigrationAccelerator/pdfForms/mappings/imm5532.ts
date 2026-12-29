import { AnswerContext, joinParts, splitName, parseFormDate } from "../answerContext";
import { PdfAssignment, PdfFormBuildOptions } from "../types";

const P = "IMM_5532/page1";

const buildImm5532Assignments = (
  ctx: AnswerContext,
  options: PdfFormBuildOptions
): PdfAssignment[] => {
  const out: PdfAssignment[] = [];
  const add = (path: string, value: string | undefined | null) => {
    const clean = String(value ?? "").trim();
    if (clean) out.push({ path, value: clean });
  };

  const addRow = (table: string, row: string, columns: (string | undefined | null)[], columnNames: string[]) => {
    columns.forEach((value, idx) => add(`${P}/${table}/${row}/${columnNames[idx]}`, value));
  };

  const yesNo = (index: number, value: boolean | undefined, yesCode: string, noCode: string) => {
    if (value === true) add(`${P}/yesNo[${index}]`, yesCode);
    else if (value === false) add(`${P}/yesNo[${index}]`, noCode);
  };

  const sponsorSection = "sponsor_personal_info";
  const paSection = "pa_personal_info";
  const sponsorDob = ctx.date("sponsor_dob", sponsorSection);
  const paDob = ctx.date("date_of_birth", paSection);

  // Section 1: sponsor / partner identification
  add(`${P}/familyNameSponsor`, ctx.text("sponsor_last_name", sponsorSection));
  add(`${P}/givenNameSponsor`, ctx.text("sponsor_first_name", sponsorSection));
  if (sponsorDob) add(`${P}/DOBSponsor`, sponsorDob.iso);
  add(`${P}/clientIDSponsor`, ctx.text("uci_number", sponsorSection));
  add(`${P}/familyNamePartner`, ctx.text("last_name", paSection));
  add(`${P}/givenNamePartner`, ctx.text("first_name", paSection));
  if (paDob) add(`${P}/DOBPartner`, paDob.iso);
  add(`${P}/clientIDPartner`, ctx.text("uci_number", paSection));

  // Part A Q1: sponsor employment history (5 rows)
  const employment = ctx.list("sponsor_employment_repeater", "sponsor_histories");
  employment.slice(0, 5).forEach((item: any, i: number) => {
    const d1 = parseFormDate(item?.hist_from);
    const d2 = parseFormDate(item?.hist_to);
    const employer = joinParts([item?.emp_name, item?.emp_address, item?.emp_phone], ", ");
    addRow(
      "Table1",
      `Row${i + 2}`,
      [d1?.yyyymm, d2?.yyyymm, employer, item?.hist_occupation, item?.emp_income],
      ["Cell2", "Cell4", "Cell5", "Cell6", "Cell6[1]"]
    );
  });

  // Part A Q2: other sponsorships
  const sponsoredOthers = ctx.list("sponsored_others_repeater", "sponsor_education_dependents");
  const sponsoredYes = ctx.bool("has_sponsored_others", "sponsor_education_dependents");
  yesNo(0, sponsoredYes, "1", "2");
  sponsoredOthers.slice(0, 5).forEach((item: any, i: number) => {
    const dob = parseFormDate(item?.dep_dob);
    const name = splitName(item?.dep_name);
    const role = String(item?.sponsored_person_role || "").replace(/co-sponsor/i, "Co-signer");
    addRow("Table1[1]", `Row${i + 2}`, [name.family, name.given, dob?.iso, role], ["Cell4", "Cell4[1]", "Cell6", "Cell6[1]"]);
  });

  // Part A Q3: dependents
  const dependents = ctx.list("dependents_repeater", "sponsor_education_dependents");
  dependents.slice(0, 4).forEach((item: any, i: number) => {
    const dob = parseFormDate(item?.dep_dob);
    const name = splitName(item?.dep_name);
    addRow("Table1[2]", `Row${i + 2}`, [name.family, name.given, dob?.iso], ["Cell4", "Cell4[1]", "Cell6"]);
  });

  // Part A Q4: education
  const eduFields: [string, string, string][] = [
    ["sponsor_edu_elementary", "elementary", "years1"],
    ["sponsor_edu_highschool", "secondary", "years2"],
    ["sponsor_edu_college", "college", "years3"],
  ];
  eduFields.forEach(([fieldId, checkName, yearsName]) => {
    const years = Number(ctx.text(fieldId, "sponsor_education_dependents"));
    if (Number.isFinite(years) && years > 0) {
      add(`${P}/${checkName}`, "1");
      add(`${P}/${yearsName}`, String(years));
    }
  });

  // Part A Q5: sponsor address history (5 rows)
  const addressHistory = ctx.list("address_history_repeater", "sponsor_histories");
  addressHistory.slice(0, 5).forEach((item: any, i: number) => {
    const from = parseFormDate(item?.addr_from);
    const to = parseFormDate(item?.addr_to);
    const street = joinParts([item?.addr_street_number, item?.addr_street_name], " ");
    addRow(
      "Table1[3]",
      `Row${i + 2}`,
      [from?.yyyymm, to?.yyyymm, street, item?.addr_city, item?.addr_state, item?.addr_postal_code, item?.addr_country],
      ["Cell2", "Cell4", "Cell6", "Cell6[1]", "Cell6[2]", "Cell6[3]", "Cell6[4]"]
    );
  });

  // Part A Q7: sponsor previous relationships (3 rows)
  const sponsorPrev = ctx.list("previous_marriages_repeater", "sponsor_previous_marriages");
  yesNo(2, ctx.bool("sponsor_previously_married", "sponsor_previous_marriages"), "1", "2");
  sponsorPrev.slice(0, 3).forEach((item: any, i: number) => {
    const dob = parseFormDate(item?.prev_spouse_dob);
    const from = parseFormDate(item?.prev_marriage_date);
    const to = parseFormDate(item?.prev_marriage_end);
    const name = splitName(item?.prev_spouse_name);
    addRow(
      "Table2",
      `Row${i + 1}`,
      [dob?.iso, name.family, name.given, from?.yyyymm, to?.yyyymm, ""],
      ["Cell2", "Cell3", "Cell4", "Cell5", "Cell6", "Cell7"]
    );
  });

  // Part B Q2: relatives in Canada
  const relatives = ctx.list("relatives_in_canada_repeater", "pa_family");
  if (relatives.length) yesNo(5, true, "1", "2");
  relatives.slice(0, 4).forEach((item: any, i: number) => {
    const dob = parseFormDate(item?.fam_dob);
    const name = splitName(item?.fam_name);
    addRow(
      "Table1[5]",
      `Row${i + 2}`,
      [name.family, name.given, dob?.iso, item?.fam_pob, item?.fam_marital, item?.fam_relationship, item?.fam_address],
      ["Cell4", "Cell4[1]", "Cell6", "Cell4[2]", "Cell4[3]", "Cell4[4]", "Cell4[5]"]
    );
  });

  // Part B Q3: principal applicant previous relationships
  const paPrev = ctx.list("previous_marriages_repeater", "pa_previous_marriages");
  yesNo(6, ctx.bool("pa_previously_married", "pa_previous_marriages"), "2", "1");
  paPrev.slice(0, 3).forEach((item: any, i: number) => {
    const dob = parseFormDate(item?.prev_spouse_dob);
    const from = parseFormDate(item?.prev_marriage_date);
    const to = parseFormDate(item?.prev_marriage_end);
    const name = splitName(item?.prev_spouse_name);
    addRow(
      "Table2[1]",
      `Row${i + 1}`,
      [dob?.iso, name.family, name.given, from?.yyyymm, to?.yyyymm, ""],
      ["Cell2", "Cell3", "Cell4", "Cell5", "Cell6", "Cell7"]
    );
  });

  // Part C Q1/Q2: first meeting and contact
  add(`${P}/lastLive[1]`, ctx.text("first_met_place", "relationship_details"));
  add(`${P}/lastLive[2]`, ctx.text("first_met_details", "relationship_details"));
  const introducedBy = ctx.text("introduced_by", "relationship_details");
  if (introducedBy) yesNo(7, true, "1", "2");
  add(`${P}/lastLive[3]`, introducedBy);

  const firstContactDetails = ctx.text("first_contact_details", "relationship_details");
  const firstContactDate = ctx.date("first_contact_date", "relationship_details");
  const contactCombined = joinParts(
    [firstContactDate ? `Date of first contact: ${firstContactDate.iso}` : "", firstContactDetails],
    "\n"
  );
  if (contactCombined) yesNo(8, true, "2", "1");
  add(`${P}/lastLive[4]`, contactCombined);

  // Part C Q5/Q6: communication
  add(`${P}/lastLive[8]`, ctx.text("communication_language", "relationship_details"));
  add(`${P}/lastLive[9]`, ctx.text("current_contact_methods", "relationship_details"));

  // Part C Q7: people who know about the relationship (parents and sibling)
  const people: { name: string; related: string; relationship: string; meetDate: string }[] = [
    {
      name: ctx.text("sponsor_father_name", "meeting_family_friends"),
      related: "Sponsor",
      relationship: "Father",
      meetDate: "sponsor_father_meet_date",
    },
    {
      name: ctx.text("sponsor_mother_name", "meeting_family_friends"),
      related: "Sponsor",
      relationship: "Mother",
      meetDate: "sponsor_mother_meet_date",
    },
    {
      name: ctx.text("pa_father_name", "meeting_family_friends"),
      related: "Principal Applicant",
      relationship: "Father",
      meetDate: "pa_father_meet_date",
    },
    {
      name: ctx.text("pa_mother_name", "meeting_family_friends"),
      related: "Principal Applicant",
      relationship: "Mother",
      meetDate: "pa_mother_meet_date",
    },
    {
      name: ctx.text("sibling_name", "meeting_family_friends"),
      related: "Sponsor",
      relationship: "Sibling",
      meetDate: "sibling_meet_date",
    },
  ].filter((p) => p.name);

  if (people.length) yesNo(11, true, "2", "1");
  people.slice(0, 5).forEach((person, i) => {
    const name = splitName(person.name);
    const met = parseFormDate(ctx.raw(person.meetDate, "meeting_family_friends"));
    addRow(
      "Table1[7]",
      `Row${i + 2}`,
      [name.family, name.given, person.related, person.relationship, met?.iso],
      ["Cell6", "Cell6[1]", "Cell6[2]", "Cell6[3]", "Cell6[4]"]
    );
  });

  // Part C Q8: arranged marriage
  const marriageType = ctx.text("marriage_type", "wedding_ceremonies").toLowerCase();
  if (marriageType) {
    const arranged = marriageType === "arranged" || marriageType === "both";
    yesNo(12, arranged, "2", "1");
  }

  // Part C Q9: ceremonies
  const ceremonies = ctx.list("ceremonies_repeater", "wedding_ceremonies");
  if (ceremonies.length) yesNo(13, true, "2", "1");
  ceremonies.slice(0, 5).forEach((item: any, i: number) => {
    const date = parseFormDate(item?.ceremony_date);
    addRow(
      "Table1[8]",
      `Row${i + 2}`,
      [date?.iso, item?.ceremony_name, item?.ceremony_address, item?.ceremony_guests, ""],
      ["Cell6", "Cell6[1]", "Cell6[2]", "Cell6[3]", "Cell6[4]"]
    );
  });

  // Part C Q11: additional relationship information
  const extraInfo =
    ctx.text("relationship_love_story", "relationship_details") ||
    ctx.text("relationship_development", "relationship_details");
  add(`${P}/lastLive[14]`, extraInfo);

  return out;
};

export default buildImm5532Assignments;
