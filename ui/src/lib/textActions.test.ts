import { describe, expect, it } from 'vitest';
import { textActions, type TextFacts } from './textActions';

const base: TextFacts = { editable: false, readOnly: false, secret: false, selected: false, hasText: false, link: '' };

describe('the right-click text menu', () => {
  it('offers nothing on a blank part of a page', () => {
    expect(textActions(base)).toEqual([]);
  });
  it('offers Copy and Select all for selected words on a page', () => {
    expect(textActions({ ...base, selected: true })).toEqual(['copy', 'all']);
  });
  it('offers every action in a field with a selection', () => {
    expect(textActions({ ...base, editable: true, selected: true, hasText: true })).toEqual(['cut', 'copy', 'paste', 'all']);
  });
  it('offers only Paste in an empty field', () => {
    expect(textActions({ ...base, editable: true })).toEqual(['paste']);
  });
  it('never cuts from or pastes into a field that cannot be changed', () => {
    expect(textActions({ ...base, editable: true, readOnly: true, selected: true, hasText: true })).toEqual(['copy', 'all']);
  });
  it('never copies or cuts a password', () => {
    expect(textActions({ ...base, editable: true, secret: true, selected: true, hasText: true })).toEqual(['paste', 'all']);
  });
  it('adds Copy link on a link', () => {
    expect(textActions({ ...base, link: 'https://example.com' })).toEqual(['link']);
    expect(textActions({ ...base, selected: true, link: 'https://example.com' })).toEqual(['copy', 'all', 'link']);
  });
});
