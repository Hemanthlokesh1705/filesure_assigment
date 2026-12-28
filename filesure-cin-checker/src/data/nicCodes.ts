export const NIC_CODES_VERSION = "mospi-nic-subset-v2";

export const NIC_2008: Record<string, string> = {
  "01110": "Growing of cereals (except rice), leguminous crops and oil seeds",
  "17011": "Manufacture of pulp",
  "45101": "Wholesale and retail sale of new vehicles",
  "46101": "Activities of commission agents",
  "62011": "Writing, modifying, testing of computer programs",
  "62012": "Web-page designing",
  "62013": "Providing software support and maintenance to clients",
  "62020": "Computer consultancy and computer facilities management activities",
  "62099":
    "Other information technology and computer service activities n.e.c.",
  "63111": "Data entry services",
  "64191": "Monetary intermediation of commercial banks",
  "64990":
    "Other financial service activities, except insurance and pension funding, n.e.c.",
  "68100": "Real estate activities with own or leased property",
  "69100": "Legal activities",
  "69201": "Accounting, bookkeeping and auditing activities",
  "70200": "Management consultancy activities",
  "72100":
    "Research and experimental development on natural sciences and engineering",
  "74909": "Other professional, scientific and technical activities n.e.c.",
};

export const NIC_2004: Record<string, string> = {
  "17110":
    "Preparation and spinning of textile fibre including weaving of textiles",
  "40100": "Production, collection and distribution of electricity",
  "51900": "Other wholesale",
  "60300": "Transport via pipelines",
  "72200": "Software publishing, consultancy and supply",
  "72900": "Other computer related activities",
  "74999": "Other business activities n.e.c.",
  "85110": "Hospital activities",
};

export const NIC_1998: Record<string, string> = {
  "85110": "Hospital activities (legacy MCA21 digitization mapping)",
};

export function lookupNicCode(code: string): Record<string, string> {
  const matches: Record<string, string> = {};
  if (NIC_2008[code]) matches["NIC-2008"] = NIC_2008[code];
  if (NIC_2004[code]) matches["NIC-2004"] = NIC_2004[code];
  if (NIC_1998[code]) matches["NIC-1998"] = NIC_1998[code];
  return matches;
}
