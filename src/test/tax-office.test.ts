import { expect,it } from 'vitest';
import { needsTaxOfficeOrientation,readTaxOfficeContext,taxOfficeContextError,taxOfficeMapLink } from '@/lib/tax-office';
import { searchCiTaxOffices } from '@/lib/ci-tax-directory';
it('immediately requires office orientation after RCCM deposit when none is recorded',()=>{expect(needsTaxOfficeOrientation('REGISTRATION','PENDING','')).toBe(true);expect(needsTaxOfficeOrientation('REGISTRATION','VERIFIED','  ')).toBe(true);});
it('does not create duplicate orientation or apply registration routing to unrelated changes',()=>{expect(needsTaxOfficeOrientation('REGISTRATION','PENDING','Centre déclaré')).toBe(false);expect(needsTaxOfficeOrientation('ADDRESS_CHANGE','VERIFIED','')).toBe(false);expect(needsTaxOfficeOrientation('REGISTRATION','MISSING','')).toBe(false);});
it('requires the registered headquarters and locality, rather than inferring them from the activity address',()=>{expect(taxOfficeContextError(readTaxOfficeContext({address:'Activité fictive',commune:'Cocody'}))).not.toBeNull();expect(taxOfficeContextError({...readTaxOfficeContext(null),headquartersAddress:'Siège fictif',commune:'Cocody'})).toBeNull();});
it('never carries user-supplied official assignment claims into the declared context',()=>{expect(readTaxOfficeContext({taxOfficeContext:{headquartersAddress:'Siège fictif',commune:'Cocody',officiallyAssigned:true}})).toEqual({headquartersAddress:'Siège fictif',commune:'Cocody',quarter:'',taxOffice:'',taxOfficeAddress:''});});
it('sends only the declared office address to an opt-in map, never headquarters details',()=>{const context={headquartersAddress:'PRIVATE HEADQUARTERS',commune:'Cocody',quarter:'Quartier privé',taxOffice:'Centre de test',taxOfficeAddress:'Adresse publique de test'};const url=taxOfficeMapLink(context,'Côte d’Ivoire');expect(url).toBeTruthy();expect(decodeURIComponent(url??'')).toContain('Adresse publique de test');expect(decodeURIComponent(url??'')).not.toContain('PRIVATE HEADQUARTERS');expect(decodeURIComponent(url??'')).not.toContain('Quartier privé');});
it('uses the supplied organigramme for service names and reporting directions, not invented quartier boundaries',()=>{expect(searchCiTaxOffices('Cocody')).toEqual([{name:'CDI Cocody',region:'Abidjan Nord I',page:31}]);expect(searchCiTaxOffices('Plateau 1')).toContainEqual({name:'CDI Plateau 1',region:'Abidjan Nord III',page:33});expect(searchCiTaxOffices('Quartier inconnu')).toEqual([]);});
import { ciTerritorialReview, ciZoneConfirmable } from '@/lib/ci-tax-directory';
import { describe as d2, it as i2, expect as e2 } from 'vitest';
d2('CI territorial review', () => {
  i2('never confirms a zone without a published DGI boundary map', () => {
    e2(ciZoneConfirmable()).toBe(false);
    e2(ciTerritorialReview.some(z => z.zone.startsWith('Korhogo') && z.status === 'NON_CONFIRMABLE')).toBe(true);
  });
});
