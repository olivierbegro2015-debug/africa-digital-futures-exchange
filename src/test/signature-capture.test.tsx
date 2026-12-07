import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { SignaturePad } from '@/components/signature-pad';
let captures: BlobCallback[] = [];
beforeEach(() => {
  captures=[];
  const context={beginPath:vi.fn(),moveTo:vi.fn(),lineTo:vi.fn(),stroke:vi.fn(),clearRect:vi.fn(),lineWidth:0,lineCap:'round',strokeStyle:''};
  vi.spyOn(HTMLCanvasElement.prototype,'getContext').mockReturnValue(context as unknown as CanvasRenderingContext2D);
  vi.spyOn(HTMLCanvasElement.prototype,'toBlob').mockImplementation(callback => { captures.push(callback); });
});
afterEach(() => { cleanup(); vi.restoreAllMocks(); });
function pad(change:(blob:Blob|null)=>void){render(<SignaturePad onChange={change}/>);const c=screen.getByLabelText('Zone de signature');Object.defineProperty(c,'setPointerCapture',{value:vi.fn(),configurable:true});return c;}
it('does not emit a blank signature when the canvas is only tapped', () => {
  const change=vi.fn();const c=pad(change);
  fireEvent.pointerDown(c);fireEvent.pointerUp(c);
  expect(captures).toHaveLength(0);expect(change).toHaveBeenLastCalledWith(null);
});
it('discards an asynchronous old capture after the user clears the signature', () => {
  const change=vi.fn();const c=pad(change);
  fireEvent.pointerDown(c);fireEvent.pointerMove(c);fireEvent.pointerUp(c);
  expect(captures).toHaveLength(1);const old=captures[0];if(!old)throw new Error('Missing capture');
  fireEvent.click(screen.getByRole('button',{name:'Effacer'}));old(new Blob(['fictitious image'],{type:'image/png'}));
  expect(change).toHaveBeenLastCalledWith(null);
});
it('discards a capture from a previous stroke while a new stroke is being drawn', () => {
  const change=vi.fn();const c=pad(change);
  fireEvent.pointerDown(c);fireEvent.pointerMove(c);fireEvent.pointerUp(c);
  const old=captures[0];if(!old)throw new Error('Missing capture');
  fireEvent.pointerDown(c);old(new Blob(['old fictitious image'],{type:'image/png'}));
  expect(change).toHaveBeenLastCalledWith(null);
  fireEvent.pointerMove(c);fireEvent.pointerUp(c);
  const latest=captures[1];if(!latest)throw new Error('Missing new capture');const image=new Blob(['new fictitious image'],{type:'image/png'});latest(image);
  expect(change).toHaveBeenLastCalledWith(image);
});