/**
 * Words for the patient-records fields (src/lib/desk/records.ts), shared by the desk page's static
 * forms (src/pages/desk/index.astro) and the desk script. Plain data: safe to import on the server.
 */
import type { MedicalAlert, TreatmentId } from '../records';

/** Name, short label for chips, usual number of sittings (a starting point; staff change it). */
export const TREATMENT: Record<TreatmentId, [string, string, number]> = {
  'checkup-cleaning': ['Check-up & cleaning', 'Cleaning', 1],
  fillings: ['Filling', 'Filling', 1],
  'root-canal-treatment': ['Root canal', 'RCT', 3],
  'extraction-wisdom-teeth': ['Extraction', 'Extraction', 1],
  'dental-implants': ['Implant', 'Implant', 4],
  'crowns-bridges': ['Crown or bridge', 'Crown', 2],
  dentures: ['Dentures', 'Dentures', 4],
  'braces-aligners': ['Braces or aligners', 'Braces', 12],
  'gum-treatment': ['Gum treatment', 'Gums', 2],
  'childrens-dentistry': ["Children's dentistry", 'Child', 1],
  'teeth-whitening': ['Whitening', 'Whitening', 1],
};
export const ALERT: Record<MedicalAlert, string> = {
  diabetes: 'Diabetes',
  blood_thinners: 'Blood thinners',
  heart_condition: 'Heart condition',
  high_blood_pressure: 'High blood pressure',
  pregnancy: 'Pregnant',
  allergy_local_anaesthetic: 'Allergy: local anaesthetic',
  allergy_penicillin: 'Allergy: penicillin',
};
export const SEX: Record<string, string> = { female: 'Female', male: 'Male', other: 'Other' };
