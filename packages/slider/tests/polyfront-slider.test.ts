import { describe, it, expect, beforeAll, vi } from 'vitest';
import { definePolyfrontSlider,  createSlider,
  createRangeSlider,
  createVolumeControl,
  createPriceSlider,
  createDiscreteSlider,
  createSliderWithProps } from '../src/polyfront-slider';

beforeAll(() => {
  definePolyfrontSlider(); // once per suite
});

function makeEl(): any {
  const el = document.createElement('polyfront-slider') as any;
  document.body.appendChild(el);
  return el;
}

describe('PolyfrontSlider – core configuration & value math', () => {
  it('auto-derives step and disables gaps when configured', () => {
    const el = makeEl();
    el.setConfig({
      values: [0, 1500, 1600, 1700, 1800, 1900, 2000],
      disableMissingSteps: true,
      mode: 'single',
    });
    el.setValue(1600);
    expect(el.getValue()).toBe(1600);
  });

  it('respects blocked intervals (clamps to nearest enabled index)', () => {
    const el = makeEl();
    el.setConfig({ min: 0, max: 10, step: 1, blockedIntervals: [[3, 5]] });
    el.setValue(4); // 3..5 blocked
    const v = el.getValue(); // 2 or 6 are nearest legal numbers
    expect([2, 6]).toContain(v);
  });

  it('enforces minThumbDistance in range mode', () => {
    const el = makeEl();
    el.setConfig({ min: 0, max: 10, step: 1, mode: 'range', minThumbDistance: 3 });
    el.setValue([4, 5]); // too close → expand
    const [a, b] = el.getValue();
    expect(Math.abs(b - a)).toBeGreaterThanOrEqual(3);
  });

  it('output:"index" returns the index for discrete arrays', () => {
    const el = makeEl();
    el.setConfig({ values: [100, 200, 300], output: 'index', mode: 'single' });
    el.setValue(300);
    expect(el.getValue()).toBe(2);
  });

  it('output:"object" returns the original object for discrete object values', () => {
    const el = makeEl();
    el.setConfig({
      values: [{ value: 10, data: 'a' }, { value: 20, data: 'b' }, { value: 30, data: 'c' }],
      output: 'object',
      mode: 'single',
    });
    el.setValue({ value: 20 }); // grid mapping accepts object.value
    expect(el.getValue()).toEqual({ value: 20, data: 'b' });
  });

  it('clamps values within min/max when continuous', () => {
    const el = makeEl();
    el.setConfig({ min: 0, max: 100, step: 10, mode: 'single' });
    el.setValue(150);
    expect(el.getValue()).toBe(100);
  });

    it('createSlider returns an element with default cfg', () => {
    const s = createSlider();
    expect(s).toBeInstanceOf(HTMLElement);
    expect((s as any).cfg).toBeDefined();
    expect((s as any).cfg.mode).toBe('single');
  });

  it('createRangeSlider sets range mode and step', () => {
    const s = createRangeSlider(0, 50, 5);
    expect((s as any).cfg.mode).toBe('range');
    expect((s as any).min).toBe(0);
    expect((s as any).max).toBe(50);
    expect((s as any).step).toBe(5);
  });

  it('createVolumeControl produces vertical slider with sensible defaults', () => {
    const s = createVolumeControl(100);
    expect((s as any).cfg.orientation).toBe('vertical');
    expect((s as any).max).toBe(100);
  });

  it('createPriceSlider stores provided values', () => {
    const vals = [10, 20, 50];
    const s = createPriceSlider(vals);
    expect((s as any).values).toEqual(vals);
    // price slider helper should typically be range mode
    expect((s as any).cfg.mode).toBeDefined();
  });

  it('createDiscreteSlider exposes discrete values and mode', () => {
    const vals = ['XS', 'S', 'M', 'L'];
    const s = createDiscreteSlider(vals, 'single');
    expect((s as any).values).toEqual(vals);
    expect((s as any).cfg.mode).toBe('single');
  });

  it('createSliderWithProps wires callbacks and attributes', () => {
    const onInput = vi.fn();
    const onChange = vi.fn();
    const s = createSliderWithProps({ min: 0, max: 5, onInput, onChange, id: 'test-slider', className: 'c' } as any);
    // attributes
    expect(s.id).toBe('test-slider');
    expect(s.className).toContain('c');
    // events
    s.dispatchEvent(new CustomEvent('polyfront-slider-input', { detail: { value: 1 }, bubbles: true }));
    s.dispatchEvent(new CustomEvent('polyfront-slider-change', { detail: { value: 2 }, bubbles: true }));
    expect(onInput).toHaveBeenCalledWith(1);
    expect(onChange).toHaveBeenCalledWith(2);
  });
});
