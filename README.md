# Rocky

A small pixel rock who lives on your desk. He has a room, a desk, a bed, a radio, and moods.

- **Tap** him, **rub** him, or tap the floor, desk, bed, radio, plant, clock or window.
- Left alone, he keeps himself busy: he **shoots hoops**, **plays chess against himself**, trains with his **punching bag**, reads, or dances if the radio is on. You can also tell him to, in the menu or by voice ("play basketball").
- Tap the chess table, or say "let's play chess", to **play against him**: easy, medium or hard.
- **Study** starts a focus timer and he works beside you. **Sleep** puts him to bed.
- **Talk** lets you chat, using an AI model on your own computer.

## Give him a brain (Windows)

1. Have [Ollama](https://ollama.com) or [LM Studio](https://lmstudio.ai) running with a chat model. In LM Studio, start the local server.
2. Install [Python](https://www.python.org/downloads/) if you do not have it.
3. Double-click **Start Rocky.bat**. If Windows asks about the firewall, allow **private** networks only.
   The first start also sets up his ears (speech recognition, about 220 MB, once).
4. On your phone, on the same Wi-Fi, open the **setup** address it shows in Safari and follow the steps. An iPhone only shares its microphone with pages it trusts, so this installs a small certificate made on your own computer. It is limited to home network addresses.

Then tap **Talk** and speak. He hears when you are done, answers, and listens again. Say "goodnight" or "bye", or tap **Done**, to stop.

To get new features later, double-click **Update Rocky.bat**, then start him again. It keeps your `personality.txt`.

On Mac or Linux, run `python3 brain/rocky.py`. To pick a model, add `--model NAME`.

Your voice and chat go only to your computer, and your voice is never saved. Keep the `.private` folder to yourself. Anyone on the same Wi-Fi can open the address while it runs, so use it at home, not on public Wi-Fi.

## Change him

- `brain/personality.txt`: how he thinks and talks
- `rock.js`: his expressions and lines (the `M` list)
- `room.js`: his room, `play.js`: his hobbies and what he says about them, `chess.js`: the chess rules and how he thinks, `duel.js`: your game against him, `sound.js`: his sounds, `app.js`: what he does
