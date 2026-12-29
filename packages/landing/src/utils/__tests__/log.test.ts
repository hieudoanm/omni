import { describe, expect, it, vi } from 'vitest';
import { log } from '../log';

describe('log', () => {
  it('writes every log level through console.log', () => {
    const spy = vi.spyOn(console, 'log').mockImplementation(() => {});
    log.info('info message', { id: 1 });
    log.error('error message');
    log.warn('warn message');
    log.debug('debug message');
    log.trace('trace message');
    expect(spy).toHaveBeenCalledTimes(5);
    expect(spy.mock.calls[0][0]).toContain('[INFO]');
    expect(spy.mock.calls[1][0]).toContain('[ERROR]');
    expect(spy.mock.calls[2][0]).toContain('[WARN]');
    expect(spy.mock.calls[3][0]).toContain('[DEBUG]');
    expect(spy.mock.calls[4][0]).toContain('[TRACE]');
    spy.mockRestore();
  });
});
