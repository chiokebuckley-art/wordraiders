class ReaderCapture extends AudioWorkletProcessor {
 process(inputs,outputs){const a=inputs[0]?.[0];if(a?.length)this.port.postMessage(a.slice());for(const c of outputs[0]||[])c.fill(0);return true}
}
registerProcessor('reader-capture',ReaderCapture);
