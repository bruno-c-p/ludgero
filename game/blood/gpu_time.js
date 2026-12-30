/**
 * Times one frame on the GPU now and then, where the browser has the timer extension (Chrome, mostly not on phones; Firefox and Safari do not). Null without it.
 * The answer comes frames later, so nothing waits for it.
 */
export function createGpuTimer(gl, every = 2000) {
  const ext = gl.getExtension('EXT_disjoint_timer_query_webgl2'); if (!ext) return null;
  let query = null, open = false, next = 0;
  return {
    begin(now) { if (query || now < next || !(query = gl.createQuery())) return; next = now + every; open = true; gl.beginQuery(ext.TIME_ELAPSED_EXT, query); },
    end() { if (open) { open = false; gl.endQuery(ext.TIME_ELAPSED_EXT); } },
    /** Milliseconds of the frame timed last, once, or null. A measurement the GPU itself calls unreliable is dropped. */
    read() {
      if (!query || open || !gl.getQueryParameter(query, gl.QUERY_RESULT_AVAILABLE)) return null;
      const ms = gl.getParameter(ext.GPU_DISJOINT_EXT) ? null : gl.getQueryParameter(query, gl.QUERY_RESULT) / 1e6; gl.deleteQuery(query); query = null; return ms;
    },
  };
}
