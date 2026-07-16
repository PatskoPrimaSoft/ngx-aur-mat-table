import { ANGULAR_MAJOR, INSTALL_CMD, LIB_VERSION } from './version';

describe('version', () => {
  it('LIB_VERSION — semver из package.json библиотеки', () => {
    expect(LIB_VERSION).toMatch(/^\d+\.\d+\.\d+/);
  });

  it('ANGULAR_MAJOR — первая цифра версии, у 19.x это 19+', () => {
    expect(ANGULAR_MAJOR).toBe(LIB_VERSION.split('.')[0]);
    expect(Number(ANGULAR_MAJOR)).toBeGreaterThanOrEqual(19);
  });

  it('INSTALL_CMD — команда установки пакета', () => {
    expect(INSTALL_CMD).toBe('npm install ngx-aur-mat-table');
  });
});
