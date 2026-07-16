import 'package:flutter/material.dart';
import 'package:socket_io_client/socket_io_client.dart' as io;
import 'package:randomchat/l10n/app_localizations.dart';
import 'package:randomchat/l10n/locale_service.dart';
import 'package:randomchat/services/auth_service.dart';
import 'package:randomchat/services/config.dart';
import 'package:randomchat/widgets/filter_section.dart';
import 'package:randomchat/widgets/language_switcher.dart';
import 'login_screen.dart';

enum ChatStatus { idle, searching, connected, partnerLeft }

class ChatMessage {
  final String text;
  final String from;
  final bool isMine;
  final bool isSystem;

  ChatMessage({
    required this.text,
    required this.from,
    this.isMine = false,
    this.isSystem = false,
  });
}

class ChatScreen extends StatefulWidget {
  final AuthData auth;

  const ChatScreen({super.key, required this.auth});

  @override
  State<ChatScreen> createState() => _ChatScreenState();
}

class _ChatScreenState extends State<ChatScreen> {
  late AuthData _auth;
  io.Socket? _socket;
  ChatStatus _status = ChatStatus.idle;
  String _partnerName = '';
  final List<ChatMessage> _messages = [];
  final _inputController = TextEditingController();
  final _scrollController = ScrollController();

  L10n get _l10n => L10n.of(LocaleService.instance.language);

  @override
  void initState() {
    super.initState();
    _auth = widget.auth;
    _connectSocket();
  }

  void _connectSocket() {
    _socket = io.io(
      apiBaseUrl,
      io.OptionBuilder()
          .setTransports(['websocket'])
          .setAuth({'token': _auth.token})
          .enableAutoConnect()
          .build(),
    );

    _socket!.on('searching', (_) {
      setState(() {
        _status = ChatStatus.searching;
        _partnerName = '';
        _messages.clear();
      });
    });

    _socket!.on('matched', (data) {
      final partner = data['partner']['displayName'] as String;
      setState(() {
        _status = ChatStatus.connected;
        _partnerName = partner;
        _messages.clear();
        _messages.add(ChatMessage(
          text: _l10n.matchedWith(partner),
          from: 'system',
          isSystem: true,
        ));
      });
    });

    _socket!.on('message', (data) {
      setState(() {
        _messages.add(ChatMessage(
          text: data['text'],
          from: data['from'],
        ));
      });
      _scrollToBottom();
    });

    _socket!.on('partner_left', (_) {
      setState(() {
        _status = ChatStatus.partnerLeft;
        _messages.add(ChatMessage(
          text: _l10n.partnerLeft,
          from: 'system',
          isSystem: true,
        ));
      });
    });

    _socket!.on('partner_disconnected', (_) {
      setState(() {
        _status = ChatStatus.partnerLeft;
        _messages.add(ChatMessage(
          text: _l10n.partnerDisconnected,
          from: 'system',
          isSystem: true,
        ));
      });
    });
  }

  void _startSearch() {
    _socket?.emit('find_partner');
    setState(() => _status = ChatStatus.searching);
  }

  void _nextPartner() {
    _socket?.emit('next_partner');
    setState(() {
      _status = ChatStatus.searching;
      _messages.clear();
    });
  }

  void _stopSearch() {
    _socket?.emit('stop_search');
    setState(() {
      _status = ChatStatus.idle;
      _messages.clear();
      _partnerName = '';
    });
  }

  void _sendMessage() {
    final text = _inputController.text.trim();
    if (text.isEmpty || _status != ChatStatus.connected) return;

    _socket?.emit('send_message', {'text': text});
    setState(() {
      _messages.add(ChatMessage(
        text: text,
        from: _auth.displayName,
        isMine: true,
      ));
    });
    _inputController.clear();
    _scrollToBottom();
  }

  void _scrollToBottom() {
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (_scrollController.hasClients) {
        _scrollController.animateTo(
          _scrollController.position.maxScrollExtent,
          duration: const Duration(milliseconds: 200),
          curve: Curves.easeOut,
        );
      }
    });
  }

  Future<void> _logout() async {
    _socket?.disconnect();
    await AuthService.logout();
    if (!mounted) return;
    Navigator.of(context).pushAndRemoveUntil(
      MaterialPageRoute(builder: (_) => const LoginScreen()),
      (_) => false,
    );
  }

  @override
  Widget build(BuildContext context) {
    return ListenableBuilder(
      listenable: LocaleService.instance,
      builder: (context, _) {
        final l10n = L10n.of(LocaleService.instance.language);

        return Scaffold(
          appBar: AppBar(
            title: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(l10n.appName, style: const TextStyle(fontSize: 18)),
                Text(
                  _auth.displayName,
                  style: const TextStyle(fontSize: 12, fontWeight: FontWeight.normal),
                ),
              ],
            ),
            actions: [
              IconButton(icon: const Icon(Icons.logout), onPressed: _logout),
            ],
          ),
          body: _buildBody(l10n),
          bottomNavigationBar: SafeArea(
            child: Padding(
              padding: const EdgeInsets.symmetric(vertical: 12),
              child: const Center(child: LanguageSwitcher()),
            ),
          ),
        );
      },
    );
  }

  Widget _buildBody(L10n l10n) {
    switch (_status) {
      case ChatStatus.idle:
        return SingleChildScrollView(
          padding: const EdgeInsets.all(24),
          child: Column(
            children: [
              FilterSection(
                auth: _auth,
                l10n: l10n,
                onUpdate: (auth) => setState(() => _auth = auth),
              ),
              Text(
                l10n.welcome,
                style: const TextStyle(fontSize: 22, fontWeight: FontWeight.bold),
              ),
              const SizedBox(height: 12),
              Text(
                l10n.welcomeDesc,
                textAlign: TextAlign.center,
                style: TextStyle(color: Colors.grey[400]),
              ),
              const SizedBox(height: 32),
              FilledButton.icon(
                onPressed: _startSearch,
                icon: const Icon(Icons.search),
                label: Text(l10n.startSearch),
              ),
            ],
          ),
        );

      case ChatStatus.searching:
        return SingleChildScrollView(
          padding: const EdgeInsets.all(24),
          child: Column(
            children: [
              FilterSection(
                auth: _auth,
                l10n: l10n,
                onUpdate: (auth) => setState(() => _auth = auth),
                disabled: true,
              ),
              const SizedBox(height: 20),
              const CircularProgressIndicator(),
              const SizedBox(height: 20),
              Text(l10n.searching),
              const SizedBox(height: 24),
              OutlinedButton(
                onPressed: _stopSearch,
                child: Text(l10n.cancel),
              ),
            ],
          ),
        );

      case ChatStatus.connected:
      case ChatStatus.partnerLeft:
        return Column(
          children: [
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 10),
              color: const Color(0xFF1E293B),
              child: Row(
                children: [
                  Expanded(
                    child: Text(
                      _status == ChatStatus.connected
                          ? l10n.chatWith(_partnerName)
                          : l10n.partnerLeft,
                    ),
                  ),
                  TextButton(onPressed: _nextPartner, child: Text(l10n.next)),
                  TextButton(onPressed: _stopSearch, child: Text(l10n.stop)),
                ],
              ),
            ),
            Expanded(
              child: ListView.builder(
                controller: _scrollController,
                padding: const EdgeInsets.all(16),
                itemCount: _messages.length,
                itemBuilder: (context, index) {
                  final msg = _messages[index];
                  if (msg.isSystem) {
                    return Center(
                      child: Container(
                        margin: const EdgeInsets.symmetric(vertical: 6),
                        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
                        decoration: BoxDecoration(
                          color: const Color(0xFF6366F1).withValues(alpha: 0.2),
                          borderRadius: BorderRadius.circular(8),
                        ),
                        child: Text(msg.text, style: const TextStyle(fontSize: 13)),
                      ),
                    );
                  }

                  return Align(
                    alignment: msg.isMine ? Alignment.centerRight : Alignment.centerLeft,
                    child: Container(
                      margin: const EdgeInsets.symmetric(vertical: 4),
                      padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
                      constraints: BoxConstraints(
                        maxWidth: MediaQuery.of(context).size.width * 0.75,
                      ),
                      decoration: BoxDecoration(
                        color: msg.isMine
                            ? const Color(0xFF6366F1)
                            : const Color(0xFF1E293B),
                        borderRadius: BorderRadius.circular(12),
                      ),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          if (!msg.isMine)
                            Text(
                              msg.from,
                              style: TextStyle(fontSize: 11, color: Colors.grey[400]),
                            ),
                          Text(msg.text),
                        ],
                      ),
                    ),
                  );
                },
              ),
            ),
            if (_status == ChatStatus.connected)
              Padding(
                padding: const EdgeInsets.all(12),
                child: Row(
                  children: [
                    Expanded(
                      child: TextField(
                        controller: _inputController,
                        decoration: InputDecoration(
                          hintText: l10n.messagePlaceholder,
                          border: const OutlineInputBorder(),
                        ),
                        onSubmitted: (_) => _sendMessage(),
                      ),
                    ),
                    const SizedBox(width: 8),
                    IconButton.filled(
                      onPressed: _sendMessage,
                      icon: const Icon(Icons.send),
                    ),
                  ],
                ),
              ),
          ],
        );
    }
  }

  @override
  void dispose() {
    _socket?.disconnect();
    _inputController.dispose();
    _scrollController.dispose();
    super.dispose();
  }
}
