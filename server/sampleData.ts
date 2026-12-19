import type { SupportedLangCode } from '../src/types.ts';

export interface SampleDocSection {
  heading: string;
  paragraphs: string[];
}

export interface SampleDocumentDef {
  slug: string;
  fileName: string;
  title: string;
  category:
    | 'Property & Housing'
    | 'Employment & Work'
    | 'Business & Contracts'
    | 'Finance & Insurance'
    | 'Personal & Official';
  languageCode: SupportedLangCode;
  languageName: 'English' | 'Kannada' | 'Hindi';
  description: string;
  headerLines: string[];
  sections: SampleDocSection[];
  signatureLines: string[];
}

export const SAMPLE_DOCUMENTS: SampleDocumentDef[] = [
  {
    slug: 'rental-lease-en',
    fileName: 'Sample_Residential_Lease_Agreement_EN.docx',
    title: 'Residential Rental / Lease Agreement',
    category: 'Property & Housing',
    languageCode: 'en',
    languageName: 'English',
    description: '11-month residential flat lease with rent escalation, deposit deductions, maintenance, and lock-in clause.',
    headerLines: [
      'RESIDENTIAL LEASE AND TENANCY AGREEMENT',
      '(SAMPLE EDUCATIONAL TEMPLATE — NOT AN EXECUTED INSTRUMENT)',
      'Executed at Bengaluru, Karnataka, on 01 January 2027',
    ],
    sections: [
      {
        heading: '1. Parties to the Agreement',
        paragraphs: [
          'This Residential Lease Agreement ("Agreement") is made and entered into between Mr. Rajesh Nair, residing at No. 14, 2nd Cross, Indiranagar, Bengaluru – 560038 (hereinafter referred to as the "LESSOR" or "Owner"), of the ONE PART;',
          'AND Ms. Ananya Deshmukh, daughter of Mr. Vijay Deshmukh, permanently residing at Flat 204, Shanti Residency, Pune – 411004 (hereinafter referred to as the "LESSEE" or "Tenant"), of the OTHER PART.',
        ],
      },
      {
        heading: '2. Demised Premises',
        paragraphs: [
          'The Lessor hereby agrees to let out to the Lessee the residential apartment bearing Flat No. 402, Fourth Floor, Green View Apartments, Koramangala 4th Block, Bengaluru – 560034, consisting of two bedrooms, one hall, one kitchen, two attached bathrooms, and one covered car parking slot, solely for residential purposes.',
        ],
      },
      {
        heading: '3. Term and Lock-in Period',
        paragraphs: [
          'The lease shall remain in force for a period of eleven (11) months commencing from 01 February 2027 and expiring on 31 December 2027. The Agreement may be renewed upon mutual written consent with a five percent (5%) annual escalation in monthly rent.',
          'Lock-in Clause: The Lessee agrees to a mandatory lock-in period of six (6) months from the commencement date. If the Lessee vacates the premises prior to completing six (6) months, the Lessee shall forfeit two (2) months of rent from the security deposit as liquidated damages.',
        ],
      },
      {
        heading: '4. Monthly Rent and Payment Terms',
        paragraphs: [
          'The Lessee shall pay a monthly rent of INR 32,000/- (Rupees Thirty-Two Thousand Only) on or before the 5th day of every succeeding calendar month via bank transfer or UPI to the account designated by the Lessor.',
          'Late Payment Penalty: Any rent remaining unpaid after the 10th day of the month shall attract a late fee of INR 500/- per day until fully cleared.',
        ],
      },
      {
        heading: '5. Security Deposit and Deductions',
        paragraphs: [
          'The Lessee has paid an interest-free refundable security deposit of INR 1,50,000/- (Rupees One Lakh Fifty Thousand Only) by bank transfer. The Lessor shall refund the deposit within forty-five (45) days after peaceful handover of keys, subject to deduction of pending utility bills, unpaid rent, damages beyond normal wear and tear, and one full month’s rent toward mandatory repainting and deep cleaning.',
        ],
      },
      {
        heading: '6. Utilities and Maintenance Responsibilities',
        paragraphs: [
          'The Lessee shall promptly pay monthly electricity, water, piped gas, internet charges, and the monthly apartment association maintenance fee of INR 3,500/-. Major structural repairs (plumbing inside walls, external seepage, roof leaks) shall be borne by the Lessor.',
        ],
      },
      {
        heading: '7. Restrictions and Subletting',
        paragraphs: [
          'The Lessee shall not sublet, assign, or part with possession of the premises or any portion thereof without the Lessor’s prior written consent. No illegal, commercial, or hazardous activity shall be conducted inside the apartment.',
          'Inspection Right: The Lessor or authorized representative reserves the right to inspect the premises with twenty-four (24) hours prior notice—or immediately without notice in cases of perceived emergency.',
        ],
      },
      {
        heading: '8. Termination and Notice Period',
        paragraphs: [
          'After expiry of the lock-in period, either party may terminate this Agreement by providing sixty (60) days prior written notice via email or registered post. The Lessor may terminate immediately with seven (7) days notice if rent defaults for two (2) consecutive months.',
        ],
      },
      {
        heading: '9. Governing Law and Missing Schedules',
        paragraphs: [
          'This Agreement shall be governed by the laws of India, and courts in Bengaluru shall have exclusive jurisdiction. Note: The itemized inventory of fixtures and fittings (Annexure A) has been left blank and is to be attached prior to handover.',
        ],
      },
    ],
    signatureLines: [
      'IN WITNESS WHEREOF, both parties have executed this sample Agreement on the date first written above.',
      'LESSOR: Mr. Rajesh Nair   _______________________     Date: ____________',
      'LESSEE: Ms. Ananya Deshmukh _____________________     Date: ____________',
      'WITNESS 1: ________________________    WITNESS 2: ________________________',
    ],
  },
  {
    slug: 'sale-deed-en',
    fileName: 'Sample_Property_Sale_Deed_EN.docx',
    title: 'Property Sale Deed (Draft)',
    category: 'Property & Housing',
    languageCode: 'en',
    languageName: 'English',
    description: 'Draft immovable property conveyance deed covering consideration, title indemnity, encumbrance status, and handover.',
    headerLines: [
      'DEED OF ABSOLUTE SALE',
      '(SAMPLE EDUCATIONAL TEMPLATE — FOR DOCUMENT ANALYSIS TESTING ONLY)',
      'Dated: 15 March 2027 | Place: Mysuru, Karnataka',
    ],
    sections: [
      {
        heading: '1. Vendor and Purchaser',
        paragraphs: [
          'This Deed of Absolute Sale is executed by Mr. Suresh Hegde, son of Late Mr. Narayana Hegde, aged 58 years, residing at No. 22, Saraswathipuram, Mysuru – 570009 ("VENDOR"), in favour of Mrs. Kavitha Rao, wife of Mr. Harish Rao, aged 42 years, residing at No. 88, Vijayanagar 2nd Stage, Mysuru – 570017 ("PURCHASER").',
        ],
      },
      {
        heading: '2. Schedule Property',
        paragraphs: [
          'All that piece and parcel of residential vacant site bearing Site No. 17, Khata No. 412/B, measuring East to West 40 feet and North to South 30 feet (total 1,200 square feet), situated in Hebbal Extension, Mysuru, bounded on East by Road, West by Site No. 18, North by Site No. 16, and South by Private Property.',
        ],
      },
      {
        heading: '3. Sale Consideration and Payment',
        paragraphs: [
          'The total agreed sale consideration is INR 48,00,000/- (Rupees Forty-Eight Lakhs Only). The Purchaser has paid INR 10,00,000/- as earnest advance via RTGS dated 10 February 2027, and the balance of INR 38,00,000/- is paid via Demand Draft No. [________] drawn on State Bank of India, Mysuru Branch.',
          'The Vendor hereby acknowledges receipt of the entire sale consideration and releases the Purchaser from further liability regarding payment.',
        ],
      },
      {
        heading: '4. Title Assurance and Encumbrance',
        paragraphs: [
          'The Vendor declares that the Vendor is the absolute and lawful owner with clear, marketable title, and that the Schedule Property is free from all mortgages, liens, attachments, litigation, unpaid municipal taxes, or third-party claims up to the date of registration.',
        ],
      },
      {
        heading: '5. Indemnity Clause',
        paragraphs: [
          'The Vendor covenants to indemnify and keep indemnified the Purchaser against all losses, costs, legal fees, and claims arising from any defect in title or undisclosed prior encumbrance discovered after execution of this Deed.',
        ],
      },
      {
        heading: '6. Stamp Duty, Registration, and Possession',
        paragraphs: [
          'All applicable stamp duty, registration charges, and incidental legal fees shall be borne solely by the Purchaser. Vacant, peaceful physical possession along with all original title documents and tax receipts is handed over simultaneously upon registration.',
        ],
      },
    ],
    signatureLines: [
      'VENDOR: Mr. Suresh Hegde   _______________________',
      'PURCHASER: Mrs. Kavitha Rao ______________________',
      'Sub-Registrar Endorsement & Seal: [To be completed at Registration Office]',
    ],
  },
  {
    slug: 'employment-contract-en',
    fileName: 'Sample_Employment_Contract_EN.docx',
    title: 'Employment Offer & Contract',
    category: 'Employment & Work',
    languageCode: 'en',
    languageName: 'English',
    description: 'Full-time software engineer contract with CTC breakdown, probation, IP assignment, non-compete, and notice buyout.',
    headerLines: [
      'EMPLOYMENT AGREEMENT',
      '(SAMPLE EDUCATIONAL TEMPLATE — NOT AN EXECUTED INSTRUMENT)',
      'Effective Date: 01 March 2027',
    ],
    sections: [
      {
        heading: '1. Parties and Appointment',
        paragraphs: [
          'Meridian Softworks Pvt. Ltd., having its registered office at Whitefield, Bengaluru ("COMPANY"), hereby offers full-time employment to Mr. Karthik Menon ("EMPLOYEE") as Software Engineer – Backend, reporting to the Engineering Manager.',
        ],
      },
      {
        heading: '2. Compensation and Benefits',
        paragraphs: [
          'The Employee shall receive an annual Cost-to-Company (CTC) of INR 14,00,000/-, consisting of INR 8,40,000/- Basic Salary, INR 3,60,000/- House Rent Allowance, INR 1,00,000/- Special Allowance, and INR 1,00,000/- Performance Variable Bonus (discretionary and contingent on company targets). Salaries are disbursed on the last working day of each month after statutory TDS and PF deductions.',
        ],
      },
      {
        heading: '3. Probation and Working Hours',
        paragraphs: [
          'The Employee shall undergo a probation period of six (6) months, extendable by up to three (3) months at the sole discretion of the Company. Normal working hours are 9:30 AM to 6:30 PM, Monday through Friday; however, the Employee agrees to work extended hours as required to meet project deadlines without additional overtime compensation.',
        ],
      },
      {
        heading: '4. Intellectual Property Assignment',
        paragraphs: [
          'All source code, algorithms, designs, documentation, inventions, and works of authorship created by the Employee during employment—or using Company resources—shall automatically vest as the sole and exclusive property of the Company worldwide and in perpetuity.',
        ],
      },
      {
        heading: '5. Confidentiality and Post-Employment Restriction',
        paragraphs: [
          'The Employee shall maintain strict confidentiality regarding client lists, pricing, source code, and trade secrets during and for five (5) years after termination.',
          'Non-Compete: For twelve (12) months following separation, the Employee shall not join, consult for, or establish any competing business operating within India in enterprise SaaS software.',
        ],
      },
      {
        heading: '6. Notice Period and Termination',
        paragraphs: [
          'During probation, either party may terminate with fifteen (15) days notice. After confirmation, the Employee must serve ninety (90) days written notice or pay equivalent gross salary in lieu, while the Company may terminate with thirty (30) days notice or immediately without notice for misconduct or policy breach.',
        ],
      },
      {
        heading: '7. Dispute Resolution',
        paragraphs: [
          'Disputes shall be referred to a sole arbitrator appointed exclusively by the Company in Bengaluru under the Arbitration and Conciliation Act, 1996. Note: Severance entitlement upon redundancy is not specified in this contract.',
        ],
      },
    ],
    signatureLines: [
      'FOR MERIDIAN SOFTWORKS PVT. LTD. ___________________     Date: ____________',
      'EMPLOYEE: Mr. Karthik Menon      ___________________     Date: ____________',
    ],
  },
  {
    slug: 'nda-en',
    fileName: 'Sample_Mutual_NDA_EN.docx',
    title: 'Non-Disclosure Agreement (NDA)',
    category: 'Employment & Work',
    languageCode: 'en',
    languageName: 'English',
    description: 'Mutual confidentiality agreement defining protected information, exclusions, return of records, and liquidated damages.',
    headerLines: [
      'MUTUAL NON-DISCLOSURE AGREEMENT',
      '(SAMPLE EDUCATIONAL TEMPLATE — FOR DOCUMENT ANALYSIS TESTING ONLY)',
      'Dated: 10 February 2027',
    ],
    sections: [
      {
        heading: '1. Parties and Purpose',
        paragraphs: [
          'This Mutual Non-Disclosure Agreement is entered into between Astra Analytics LLP, Mumbai ("Party A") and Horizon Retail Technologies Pvt. Ltd., Hyderabad ("Party B"), solely to evaluate a potential commercial data-integration partnership ("Purpose").',
        ],
      },
      {
        heading: '2. Definition of Confidential Information',
        paragraphs: [
          'Confidential Information includes all non-public business plans, financial figures, customer datasets, technical architectures, prototypes, software code, and oral disclosures identified as confidential within ten (10) days of disclosure.',
        ],
      },
      {
        heading: '3. Obligations of Receiving Party',
        paragraphs: [
          'Each receiving party shall use the Confidential Information solely for the Purpose, protect it with at least reasonable care, restrict access to employees on a strict need-to-know basis bound by written confidentiality obligations, and promptly notify the disclosing party of any unauthorized disclosure.',
        ],
      },
      {
        heading: '4. Exclusions',
        paragraphs: [
          'Confidentiality obligations do not apply to information that: (a) becomes publicly available without breach; (b) was lawfully known prior to disclosure; (c) is independently developed without reference to Confidential Information; or (d) is legally compelled by court or regulatory order.',
        ],
      },
      {
        heading: '5. Term, Return of Materials, and Remedies',
        paragraphs: [
          'This Agreement expires two (2) years from the effective date, and confidentiality obligations survive for five (5) years thereafter. Upon written request, all copies shall be returned or certified destroyed within seven (7) business days.',
          'Any breach entitles the disclosing party to seek immediate injunctive relief in addition to liquidated damages of INR 25,00,000/- per unauthorized disclosure event.',
        ],
      },
    ],
    signatureLines: [
      'PARTY A (Astra Analytics LLP): ______________________     Date: ____________',
      'PARTY B (Horizon Retail Tech): ______________________     Date: ____________',
    ],
  },
  {
    slug: 'service-agreement-en',
    fileName: 'Sample_Freelance_Service_Agreement_EN.docx',
    title: 'Freelance Service Agreement',
    category: 'Business & Contracts',
    languageCode: 'en',
    languageName: 'English',
    description: 'Independent consultant website development agreement with milestones, revisions cap, liability limit, and IP transfer.',
    headerLines: [
      'INDEPENDENT CONTRACTOR & SERVICE AGREEMENT',
      '(SAMPLE EDUCATIONAL TEMPLATE — NOT AN EXECUTED INSTRUMENT)',
      'Dated: 20 January 2027',
    ],
    sections: [
      {
        heading: '1. Parties and Scope of Work',
        paragraphs: [
          'This Agreement is between BrightLeaf Wellness Pvt. Ltd., Chennai ("CLIENT") and Mr. Pranav Kulkarni, independent UI/UX designer and developer, Bengaluru ("CONTRACTOR").',
          'Deliverables: Design and build a responsive marketing website (6 pages), contact form integration, and basic SEO metadata within forty-five (45) calendar days from project kick-off. Maximum two (2) rounds of design revisions are included.',
        ],
      },
      {
        heading: '2. Fees and Payment Schedule',
        paragraphs: [
          'Total project fee is INR 1,80,000/- plus applicable GST. Payment milestones: 40% (INR 72,000/-) upfront upon signing; 30% (INR 54,000/-) upon staging preview approval; and 30% (INR 54,000/-) within fifteen (15) days of final deployment.',
          'Scope creep or additional revisions beyond two rounds will be billed at INR 2,500/- per hour upon written approval. Client invoices unpaid beyond thirty (30) days accrue 1.5% monthly interest.',
        ],
      },
      {
        heading: '3. Ownership and Portfolio Rights',
        paragraphs: [
          'Intellectual property rights in final deliverables transfer to the Client strictly upon receipt of 100% of total fees. The Contractor retains the right to showcase screenshots in a professional portfolio unless restricted in writing.',
        ],
      },
      {
        heading: '4. Warranties and Limitation of Liability',
        paragraphs: [
          'The Contractor provides thirty (30) days of post-launch bug fixing at no cost. Total aggregate liability of the Contractor under this Agreement shall not exceed the total fees actually paid by the Client.',
        ],
      },
      {
        heading: '5. Termination',
        paragraphs: [
          'Either party may terminate with fourteen (14) days written notice. Upon early termination by the Client without cause, the Client pays for all milestones completed to date plus a cancellation fee of 20% of the remaining unpaid contract value. Upfront deposits are non-refundable once design work begins.',
        ],
      },
    ],
    signatureLines: [
      'CLIENT (BrightLeaf Wellness): _______________________     Date: ____________',
      'CONTRACTOR (Mr. Pranav Kulkarni): ___________________     Date: ____________',
    ],
  },
  {
    slug: 'mou-en',
    fileName: 'Sample_Memorandum_of_Understanding_EN.docx',
    title: 'Memorandum of Understanding (MoU)',
    category: 'Business & Contracts',
    languageCode: 'en',
    languageName: 'English',
    description: 'Academic–industry training collaboration MoU defining shared objectives, non-binding terms, duration, and exit rights.',
    headerLines: [
      'MEMORANDUM OF UNDERSTANDING (MoU)',
      '(SAMPLE EDUCATIONAL TEMPLATE — FOR DOCUMENT ANALYSIS TESTING ONLY)',
      'Executed on: 05 February 2027',
    ],
    sections: [
      {
        heading: '1. Parties',
        paragraphs: [
          'This Memorandum of Understanding is executed between Vidya Sagar Institute of Technology, Hubballi ("FIRST PARTY") and Deccan Robotics Labs Pvt. Ltd., Pune ("SECOND PARTY").',
        ],
      },
      {
        heading: '2. Purpose and Areas of Collaboration',
        paragraphs: [
          'The parties wish to collaborate on student internships, joint workshops on embedded systems and AI, faculty guest lectures, and a capstone innovation lab over a period of three (3) years.',
        ],
      },
      {
        heading: '3. Responsibilities',
        paragraphs: [
          'First Party agrees to provide classroom venues, nominate a faculty coordinator, and shortlist up to 25 eligible final-year students annually. Second Party agrees to offer at least 10 internship positions per year, mentor capstone teams, and conduct two technical seminars per semester.',
        ],
      },
      {
        heading: '4. Financial Arrangement and Non-Binding Status',
        paragraphs: [
          'Except for specific signed Statements of Work, this MoU creates no financial obligation on either party and is intended as a statement of mutual goodwill rather than a legally enforceable contract—except for confidentiality and brand-logo usage clauses.',
        ],
      },
      {
        heading: '5. Renewal and Termination',
        paragraphs: [
          'This MoU remains valid for thirty-six (36) months from signing and may be terminated by either party upon thirty (30) days prior written notice without penalty, provided ongoing student internships are allowed to conclude normally.',
        ],
      },
    ],
    signatureLines: [
      'FIRST PARTY (Principal / Authorized Signatory): ______________________',
      'SECOND PARTY (Director / Authorized Signatory): ______________________',
    ],
  },
  {
    slug: 'loan-agreement-en',
    fileName: 'Sample_Personal_Loan_Agreement_EN.docx',
    title: 'Personal Loan Agreement',
    category: 'Finance & Insurance',
    languageCode: 'en',
    languageName: 'English',
    description: 'Private personal loan agreement detailing principal, interest rate, EMI schedule, prepayment penalty, and default acceleration.',
    headerLines: [
      'PERSONAL LOAN AGREEMENT',
      '(SAMPLE EDUCATIONAL TEMPLATE — NOT AN EXECUTED INSTRUMENT)',
      'Date: 01 April 2027 | Place: Bengaluru',
    ],
    sections: [
      {
        heading: '1. Parties and Loan Principal',
        paragraphs: [
          'Kaveri FinServe NBFC Ltd., Bengaluru ("LENDER"), agrees to advance a personal unsecured loan of INR 5,00,000/- (Rupees Five Lakhs Only) to Mr. Arjun Shetty ("BORROWER"), subject to the terms set out below.',
        ],
      },
      {
        heading: '2. Interest Rate, Processing Fee, and Tenure',
        paragraphs: [
          'Interest shall accrue at a fixed rate of fourteen point five percent (14.5%) per annum on a reducing monthly balance basis over a tenure of thirty-six (36) months. A non-refundable processing fee of 2.5% (INR 12,500/-) plus GST is deducted upfront prior to disbursement.',
        ],
      },
      {
        heading: '3. Repayment Schedule',
        paragraphs: [
          'The Borrower shall repay the loan in 36 equal monthly instalments (EMI) of INR 17,210/- on or before the 5th day of every month through auto-debit mandate (NACH/e-Mandate).',
        ],
      },
      {
        heading: '4. Late Fees, Bounce Charges, and Prepayment',
        paragraphs: [
          'Each dishonoured auto-debit attracts a flat bounce charge of INR 750/- plus GST. Overdue instalments carry penal interest of 3% per month (36% per annum) on the overdue amount.',
          'Prepayment / Foreclosure: No foreclosure is permitted during the first six (6) months. Thereafter, early closure incurs a foreclosure penalty of 5% of the remaining outstanding principal.',
        ],
      },
      {
        heading: '5. Events of Default and Acceleration',
        paragraphs: [
          'If the Borrower defaults on two (2) consecutive EMIs, becomes insolvent, or provides inaccurate KYC information, the Lender may declare the entire remaining loan principal, accrued interest, and penal charges immediately due and payable upon seven (7) days notice.',
        ],
      },
    ],
    signatureLines: [
      'LENDER (Kaveri FinServe NBFC Ltd.): _________________     Date: ____________',
      'BORROWER (Mr. Arjun Shetty): ________________________     Date: ____________',
    ],
  },
  {
    slug: 'legal-notice-en',
    fileName: 'Sample_Legal_Demand_Notice_EN.docx',
    title: 'Legal Demand Notice',
    category: 'Personal & Official',
    languageCode: 'en',
    languageName: 'English',
    description: 'Formal advocate notice demanding refund of overdue security deposit within 15 days before civil legal proceedings.',
    headerLines: [
      'LEGAL NOTICE (BY REGISTERED POST A.D. & EMAIL)',
      '(SAMPLE EDUCATIONAL TEMPLATE — NOT AN ACTUAL LEGAL NOTICE)',
      'Date: 12 May 2027',
    ],
    sections: [
      {
        heading: 'To',
        paragraphs: [
          'Mr. Vikram Malhotra, Owner of Flat No. 301, Pearl Towers, MG Road, Bengaluru – 560001.',
        ],
      },
      {
        heading: 'Subject: Demand for Refund of Pending Security Deposit',
        paragraphs: [
          'Under instructions from and on behalf of my client, Ms. Neha Joshi, residing at HSR Layout, Bengaluru, I hereby serve upon you the following legal notice:',
        ],
      },
      {
        heading: 'Statement of Facts',
        paragraphs: [
          '1. That my client occupied Flat No. 301 under a Lease Agreement dated 01 February 2026 and paid an interest-free refundable security deposit of INR 1,20,000/-.',
          '2. That my client duly issued sixty (60) days written notice on 01 January 2027, cleared all rent and utility bills, and peacefully vacated and handed over keys on 01 March 2027.',
          '3. That under Clause 5 of the Lease Agreement, the deposit was refundable within 30 days (by 31 March 2027). Despite repeated emails and reminders, you have withheld INR 85,000/- without furnishing any itemized damage receipts.',
        ],
      },
      {
        heading: 'Demand and Deadline',
        paragraphs: [
          'You are hereby called upon to refund the balance sum of INR 85,000/- along with interest at 12% per annum from 01 April 2027, plus INR 5,000/- towards the cost of this legal notice, within fifteen (15) days from receipt hereof.',
          'Failing compliance, my client shall be constrained to initiate appropriate civil recovery proceedings before the competent court at Bengaluru at your sole risk and cost.',
        ],
      },
    ],
    signatureLines: [
      'Sd/- Advocate for the Sender (Sample Name)',
      'Chambers No. 18, High Court Complex, Bengaluru',
    ],
  },
  {
    slug: 'power-of-attorney-en',
    fileName: 'Sample_General_Power_of_Attorney_EN.docx',
    title: 'General Power of Attorney (Draft)',
    category: 'Personal & Official',
    languageCode: 'en',
    languageName: 'English',
    description: 'Draft GPA authorizing a trusted relative to manage property maintenance, utility filings, and rental collection.',
    headerLines: [
      'GENERAL POWER OF ATTORNEY',
      '(SAMPLE EDUCATIONAL TEMPLATE — FOR DOCUMENT ANALYSIS TESTING ONLY)',
      'Date: 08 June 2027',
    ],
    sections: [
      {
        heading: '1. Principal and Attorney-in-Fact',
        paragraphs: [
          'I, Mr. Deepak Kulkarni, aged 39 years, currently residing overseas, do hereby nominate, constitute, and appoint my sister, Mrs. Swati Kulkarni, aged 36 years, residing at Jayanagar 4th Block, Bengaluru, as my true and lawful Attorney-in-Fact ("Attorney") to act on my behalf solely in connection with my residential apartment bearing Flat No. 705, Lakeview Residency, Bengaluru.',
        ],
      },
      {
        heading: '2. Powers Granted',
        paragraphs: [
          'The Attorney is authorized to: (a) execute short-term residential lease agreements (maximum 11 months); (b) collect monthly rent and issue receipts; (c) pay property taxes, electricity, water, and association dues; and (d) represent me before local municipal bodies for maintenance approvals.',
          'Explicit Restriction: The Attorney is NOT authorized to sell, mortgage, gift, or otherwise alienate or transfer ownership of the said property.',
        ],
      },
      {
        heading: '3. Accounting and Revocation',
        paragraphs: [
          'The Attorney shall maintain accurate accounts of all receipts and expenses and share quarterly statements with the Principal. This Power of Attorney remains valid until expressly revoked in writing by the Principal and shall automatically terminate upon revocation notice.',
        ],
      },
    ],
    signatureLines: [
      'PRINCIPAL: Mr. Deepak Kulkarni ______________________     Date: ____________',
      'ATTORNEY (Accepted): Mrs. Swati Kulkarni ____________     Date: ____________',
      'Notary Public Seal: [Pending Notarization]',
    ],
  },
  {
    slug: 'affidavit-en',
    fileName: 'Sample_Sworn_Affidavit_EN.docx',
    title: 'Sworn Affidavit (Address & Name Proof)',
    category: 'Personal & Official',
    languageCode: 'en',
    languageName: 'English',
    description: 'Standard notarized declaration confirming variation in initials across academic and identity documents.',
    headerLines: [
      'AFFIDAVIT BEFORE THE NOTARY PUBLIC',
      '(SAMPLE EDUCATIONAL TEMPLATE — FOR DOCUMENT ANALYSIS TESTING ONLY)',
    ],
    sections: [
      {
        heading: 'Declaration',
        paragraphs: [
          'I, Mr. Rohit B. Sharma, son of Mr. Bhaskar Sharma, aged 28 years, residing at No. 45, Malleshwaram, Bengaluru – 560003, do hereby solemnly affirm and declare on oath as under:',
          '1. That in my SSLC and Degree Certificates my name is recorded as "Rohit B. Sharma".',
          '2. That in my Aadhaar Card and Passport my name is expanded as "Rohit Bhaskar Sharma".',
          '3. That both names—"Rohit B. Sharma" and "Rohit Bhaskar Sharma"—refer to one and the same person, i.e., myself.',
          '4. That I make this affidavit to clarify the name format for official employment verification and passport renewal records.',
        ],
      },
      {
        heading: 'Verification',
        paragraphs: [
          'I, the deponent above-named, do hereby verify that the contents of paragraphs 1 to 4 of this affidavit are true and correct to the best of my knowledge and belief, and nothing material has been concealed therefrom.',
          'Verified at Bengaluru on this [____] day of [__________], 2027.',
        ],
      },
    ],
    signatureLines: [
      'DEPONENT: Mr. Rohit B. Sharma ______________________',
      'Sworn before me: [Notary Public Stamp & Signature]',
    ],
  },
  {
    slug: 'rental-lease-kn',
    fileName: 'Sample_Mane_Badige_Oppanda_KN.docx',
    title: 'ಮನೆ ಬಾಡಿಗೆ ಒಪ್ಪಂದ (Kannada Rental Agreement)',
    category: 'Property & Housing',
    languageCode: 'kn',
    languageName: 'Kannada',
    description: 'Authentic Kannada residential rental agreement to test automatic Kannada detection, analysis, and translation.',
    headerLines: [
      'ಮನೆ ಬಾಡಿಗೆ ಒಪ್ಪಂದ ಪತ್ರ',
      '(ಮಾದರಿ ಶೈಕ್ಷಣಿಕ ದಾಖಲೆ — ಪರೀಕ್ಷೆಗಾಗಿ ಮಾತ್ರ)',
      'ಸ್ಥಳ: ಬೆಂಗಳೂರು | ದಿನಾಂಕ: 01 ಜನವರಿ 2027',
    ],
    sections: [
      {
        heading: '1. ಪಕ್ಷದಾರರ ವಿವರಗಳು',
        paragraphs: [
          'ಈ ಮನೆ ಬಾಡಿಗೆ ಒಪ್ಪಂದವು ಶ್ರೀ ಮಂಜುನಾಥ ಗೌಡ, ವಾಸಸ್ಥಳ: ಜಯನಗರ 4ನೇ ಬ್ಲಾಕ್, ಬೆಂಗಳೂರು (ಇನ್ನು ಮುಂದೆ "ಮನೆ ಮಾಲೀಕರು" ಎಂದು ಕರೆಯಲ್ಪಡುವವರು) ಮತ್ತು ಶ್ರೀಮತಿ ದಿವ್ಯಾ ಶೆಟ್ಟಿ, ವಾಸಸ್ಥಳ: ಮಂಗಳೂರು (ಇನ್ನು ಮುಂದೆ "ಬಾಡಿಗೆದಾರರು" ಎಂದು ಕರೆಯಲ್ಪಡುವವರು) ಇವರ ನಡುವೆ ಏರ್ಪಟ್ಟಿದೆ.',
        ],
      },
      {
        heading: '2. ಒಪ್ಪಂದದ ಅವಧಿ ಮತ್ತು ಲಾಕ್-ಇನ್ ನಿಯಮ',
        paragraphs: [
          'ಈ ಬಾಡಿಗೆ ಒಪ್ಪಂದವು 01 ಫೆಬ್ರವರಿ 2027 ರಿಂದ 11 (ಹನ್ನೊಂದು) ತಿಂಗಳ ಅವಧಿಗೆ ಜಾರಿಯಲ್ಲಿರುತ್ತದೆ. ಒಪ್ಪಂದವನ್ನು ಪರಸ್ಪರ ಒಪ್ಪಿಗೆಯಿಂದ ವಾರ್ಷಿಕ ಶೇಕಡಾ 5% ಬಾಡಿಗೆ ಹೆಚ್ಚಳದೊಂದಿಗೆ ನವೀಕರಿಸಬಹುದು.',
          'ಕನಿಷ್ಠ 6 (ಆರು) ತಿಂಗಳ ಲಾಕ್-ಇನ್ ಅವಧಿ ಕಡ್ಡಾಯವಾಗಿರುತ್ತದೆ. ಬಾಡಿಗೆದಾರರು 6 ತಿಂಗಳು ಪೂರ್ಣಗೊಳ್ಳುವ ಮೊದಲು ಮನೆಯನ್ನು ಖಾಲಿ ಮಾಡಿದರೆ, ಮುಂಗಡ ಠೇವಣಿಯಿಂದ 2 ತಿಂಗಳ ಬಾಡಿಗೆಯನ್ನು ಕಡಿತಗೊಳಿಸಲಾಗುತ್ತದೆ.',
        ],
      },
      {
        heading: '3. ಮಾಸಿಕ ಬಾಡಿಗೆ ಮತ್ತು ದಂಡ',
        paragraphs: [
          'ಮಾಸಿಕ ಬಾಡಿಗೆ ರೂ. 22,000/- (ಇಪ್ಪತ್ತೆರಡು ಸಾವಿರ ರೂಪಾಯಿಗಳು). ಪ್ರತಿ ತಿಂಗಳ 5ನೇ ತಾರೀಕಿನೊಳಗೆ ಆನ್‌ಲೈನ್ ಬ್ಯಾಂಕ್ ವರ್ಗಾವಣೆ ಮೂಲಕ ಪಾವತಿಸಬೇಕು.',
          'ತಿಂಗಳ 10ನೇ ತಾರೀಕಿನ ನಂತರ ಬಾಡಿಗೆ ಪಾವತಿಸಿದಲ್ಲಿ ಪ್ರತಿ ದಿನಕ್ಕೆ ರೂ. 300/- ವಿಳಂಬ ದಂಡ ವಿಧಿಸಲಾಗುತ್ತದೆ.',
        ],
      },
      {
        heading: '4. ಮುಂಗಡ ಠೇವಣಿ (Security Deposit)',
        paragraphs: [
          'ಬಾಡಿಗೆದಾರರು ಬಡ್ಡಿ ರಹಿತ ಮುಂಗಡ ಠೇವಣಿಯಾಗಿ ರೂ. 1,00,000/- (ಒಂದು ಲಕ್ಷ ರೂಪಾಯಿಗಳು) ಪಾವತಿಸಿದ್ದಾರೆ. ಮನೆಯನ್ನು ಸುಸ್ಥಿತಿಯಲ್ಲಿ ಹಸ್ತಾಂತರಿಸಿದ 45 ದಿನಗಳ ಒಳಗೆ, ಬಾಕಿ ವಿದ್ಯುತ್/ನೀರಿನ ಬಿಲ್‌ಗಳು ಮತ್ತು ಒಂದು ತಿಂಗಳ ಬಾಡಿಗೆಯಷ್ಟು ಬಣ್ಣದ (painting) ವೆಚ್ಚವನ್ನು ಕಡಿತಗೊಳಿಸಿ ಉಳಿದ ಮೊತ್ತವನ್ನು ಮರುಪಾವತಿಸಲಾಗುತ್ತದೆ.',
        ],
      },
      {
        heading: '5. ನಿರ್ವಹಣೆ ಮತ್ತು ಜವಾಬ್ದಾರಿಗಳು',
        paragraphs: [
          'ಮಾಸಿಕ ವಿದ್ಯುತ್ ಬಿಲ್, ನೀರಿನ ಶುಲ್ಕ ಮತ್ತು ಅಪಾರ್ಟ್‌ಮೆಂಟ್ ನಿರ್ವಹಣಾ ಶುಲ್ಕ ರೂ. 2,500/- ಅನ್ನು ಬಾಡಿಗೆದಾರರೇ ಪಾವತಿಸಬೇಕು. ದೊಡ್ಡ ಕಟ್ಟಡ ದುರಸ್ತಿ ವೆಚ್ಚಗಳನ್ನು ಮನೆ ಮಾಲೀಕರು ಭರಿಸಬೇಕು.',
        ],
      },
      {
        heading: '6. ಒಪ್ಪಂದ ರದ್ದತಿ ಮತ್ತು ನೋಟಿಸ್ ಅವಧಿ',
        paragraphs: [
          'ಲಾಕ್-ಇನ್ ಅವಧಿಯ ನಂತರ, ಯಾವುದೇ ಪಕ್ಷದಾರರು ಈ ಒಪ್ಪಂದವನ್ನು ರದ್ದುಗೊಳಿಸಲು 60 (ಅರವತ್ತು) ದಿನಗಳ ಮುಂಚಿತ ಲಿಖಿತ ನೋಟಿಸ್ ನೀಡಬೇಕು. ಸತತ 2 ತಿಂಗಳು ಬಾಡಿಗೆ ಬಾಕಿ ಉಳಿದಲ್ಲಿ, ಮನೆ ಮಾಲೀಕರು 7 ದಿನಗಳ ನೋಟಿಸ್ ನೀಡಿ ಒಪ್ಪಂದವನ್ನು ರದ್ದುಗೊಳಿಸುವ ಹಕ್ಕನ್ನು ಹೊಂದಿರುತ್ತಾರೆ.',
        ],
      },
    ],
    signatureLines: [
      'ಮನೆ ಮಾಲೀಕರ ಸಹಿ: ______________________     ದಿನಾಂಕ: ____________',
      'ಬಾಡಿಗೆದಾರರ ಸಹಿ: ______________________     ದಿನಾಂಕ: ____________',
      'ಸಾಕ್ಷಿ 1: __________________    ಸಾಕ್ಷಿ 2: __________________',
    ],
  },
  {
    slug: 'rental-lease-hi',
    fileName: 'Sample_Kiraya_Samjhauta_HI.docx',
    title: 'किराया समझौता (Hindi Rental Agreement)',
    category: 'Property & Housing',
    languageCode: 'hi',
    languageName: 'Hindi',
    description: 'Authentic Hindi residential rental agreement to test automatic Hindi detection, analysis, and translation.',
    headerLines: [
      'आवासीय किराया एवं पट्टा समझौता',
      '(शैक्षणिक नमूना दस्तावेज़ — केवल परीक्षण हेतु)',
      'स्थान: नई दिल्ली | दिनांक: 01 जनवरी 2027',
    ],
    sections: [
      {
        heading: '1. पक्षकारों का विवरण',
        paragraphs: [
          'यह किराया समझौता श्री अमित वर्मा, निवासी: साकेत, नई दिल्ली (जिन्हें आगे "मकान मालिक" कहा गया है) और सुश्री प्रिया शर्मा, निवासी: जयपुर, राजस्थान (जिन्हें आगे "किरायेदार" कहा गया है) के बीच निष्पादित किया गया है।',
        ],
      },
      {
        heading: '2. संपत्ति और अवधि',
        paragraphs: [
          'मकान मालिक अपने दो-बेडरूम वाले फ्लैट संख्या 208, साकेत एनक्लेव को केवल आवासीय उपयोग के लिए 11 (ग्यारह) माह की अवधि (01 फरवरी 2027 से 31 दिसंबर 2027 तक) के लिए किराये पर देते हैं। आपसी सहमति से 5% वार्षिक वृद्धि के साथ समझौते का नवीनीकरण किया जा सकता है।',
          'लॉक-इन अवधि: इस समझौते में 6 (छह) माह की अनिवार्य लॉक-इन अवधि है। यदि किरायेदार 6 माह से पहले मकान खाली करते हैं, तो सुरक्षा जमा राशि से 2 माह का किराया काटा जा सकता है।',
        ],
      },
      {
        heading: '3. मासिक किराया और विलंब शुल्क',
        paragraphs: [
          'किरायेदार प्रत्येक माह की 5 तारीख तक रुपये 28,000/- (अट्ठाईस हजार रुपये मात्र) मासिक किराया बैंक हस्तांतरण के माध्यम से भुगतान करेंगे।',
          'माह की 10 तारीख के बाद भुगतान करने पर प्रतिदिन रुपये 400/- विलंब शुल्क (penalty) देय होगा।',
        ],
      },
      {
        heading: '4. सुरक्षा जमा राशि (Security Deposit)',
        paragraphs: [
          'किरायेदार ने रुपये 84,000/- ब्याज-मुक्त वापसी योग्य सुरक्षा जमा के रूप में दिए हैं। मकान की चाबियाँ लौटाने के 45 दिनों के भीतर, बकाया बिजली/पानी के बिल और एक माह के किराये के बराबर पेंटिंग शुल्क काटकर शेष राशि लौटाई जाएगी।',
        ],
      },
      {
        heading: '5. रखरखाव एवं उपयोग शर्तें',
        paragraphs: [
          'बिजली, पानी, गैस और सोसाइटी रखरखाव शुल्क (रुपये 3,000/- प्रतिमाह) किरायेदार द्वारा वहन किया जाएगा। किसी भी प्रकार के बड़े संरचनात्मक सुधार की ज़िम्मेदारी मकान मालिक की होगी। बिना लिखित अनुमति के फ्लैट को उप-किराये (sublet) पर देना वर्जित है।',
        ],
      },
      {
        heading: '6. समाप्ति और नोटिस अवधि',
        paragraphs: [
          'लॉक-इन अवधि के बाद कोई भी पक्ष 60 (साठ) दिनों का लिखित नोटिस देकर इस समझौते को समाप्त कर सकता है। लगातार 2 माह तक किराया न देने की स्थिति में मकान मालिक 7 दिन का नोटिस देकर समझौता रद्द कर सकते हैं।',
        ],
      },
    ],
    signatureLines: [
      'मकान मालिक के हस्ताक्षर: ______________________     दिनांक: ____________',
      'किरायेदार के हस्ताक्षर: ______________________     दिनांक: ____________',
      'गवाह 1: __________________    गवाह 2: __________________',
    ],
  },
];
