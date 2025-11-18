
export interface Lead {
  'Generated Date': string;
  'Search City': string;
  'Search Country':string;
  'Lead Number': number;
  'Company Name': string;
  'Category': string;
  'Description': string;
  'Address': string;
  'City': string;
  'Country': string;
  'Phone': string;
  'Email': string;
  'Website': string;
  'LinkedIn': string;
  'Facebook': string;
  'Instagram': string;
  'Rating': number | string;
  'Review Count': number | string;
  'Business Hours': string;
  'Quality Score': number;
  'Quality Reasoning': string;
  'Status': string;
  'Contacted': boolean;
  'Notes': string;
}

export interface Source {
  title: string;
  uri: string;
}
