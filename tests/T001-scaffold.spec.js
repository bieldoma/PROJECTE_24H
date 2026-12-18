import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import App from '../frontend/src/App.vue';

describe('T001 scaffold frontend', function describeScaffoldFrontend() {
  it('monta App.vue con Vue Test Utils', function mountsAppWithVueTestUtils() {
    const wrapper = mount(App);

    expect(wrapper.exists()).toBe(true);
    expect(wrapper.find('h1').text()).toBe('Projecte 24H');
  });
});
