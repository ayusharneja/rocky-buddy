# Rocky

A small pixel rock who lives on your desk. He has a room, a desk, a bed, a radio, and moods.

- **Tap** him, **rub** him, or tap the floor, desk, bed, radio, ball, clock or window.
- **Study** starts a focus timer and he works beside you. **Sleep** puts him to bed.
- **Talk** lets you chat, using an AI model on your own computer.

## Give him a brain (Windows)

1. Have [Ollama](https://ollama.com) or [LM Studio](https://lmstudio.ai) running with a chat model. In LM Studio, start the local server.
2. Install [Python](https://www.python.org/downloads/) if you do not have it.
3. Double-click **Start Rocky.bat**. If Windows asks about the firewall, allow **private** networks only.
4. On your phone, on the same Wi-Fi, open the address it shows in Safari.

To get new features later, double-click **Update Rocky.bat**, then start him again. It keeps your `personality.txt`.

On Mac or Linux, run `python3 brain/rocky.py`. To pick a model, add `--model NAME`.

Your chat goes only to your computer. Anyone on the same Wi-Fi can open the address while it runs, so use it at home, not on public Wi-Fi.

## Change him

- `brain/personality.txt`: how he thinks and talks
- `rock.js`: his expressions and lines (the `M` list)
- `room.js`: his room, `sound.js`: his sounds, `app.js`: what he does
